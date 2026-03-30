const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Extract readable text from a PDF file buffer.
 * 
 * NOTE: pdf-parse has a known bug where it tries to load a test PDF file
 * on `require('pdf-parse')`. We work around this by lazy-loading it.
 * 
 * @param {Buffer} buffer - The PDF file buffer
 * @returns {Promise<string>} Extracted plain text
 */
async function extractFromPDF(buffer) {
  // Lazy-load pdf-parse to avoid the Windows test-file crash
  const pdfParse = require('pdf-parse/lib/pdf-parse');
  const data = await pdfParse(buffer);
  return data.text;
}

/**
 * Fetch a URL and extract readable text content (strip HTML, scripts, styles, nav, etc.).
 * @param {string} url - The URL to scrape
 * @returns {Promise<string>} Extracted plain text
 */
async function extractFromURL(url) {
  try {
    const { data } = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'SupportGenie-Bot/1.0',
      },
    });
    const $ = cheerio.load(data);

    // Remove non-content elements
    $('script, style, nav, footer, header, aside, iframe, noscript').remove();

    // Get body text and normalise whitespace
    const text = $('body').text().replace(/\s+/g, ' ').trim();

    if (!text || text.length < 10) {
      throw new Error('Extracted text is too short or empty');
    }

    return text;
  } catch (err) {
    if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
      throw new Error(`Cannot reach URL: ${url} — ${err.code}`);
    }
    if (err.response && err.response.status) {
      throw new Error(`URL returned HTTP ${err.response.status}: ${url}`);
    }
    throw err;
  }
}

/**
 * Passthrough for raw text — just trims whitespace.
 * @param {string} text - Raw text input
 * @returns {Promise<string>}
 */
async function extractFromText(text) {
  return text.trim();
}

module.exports = { extractFromPDF, extractFromURL, extractFromText };
