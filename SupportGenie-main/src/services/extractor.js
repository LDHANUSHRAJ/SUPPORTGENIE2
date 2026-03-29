const pdfParse = require('pdf-parse');
const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Extract readable text from a PDF file buffer.
 * @param {Buffer} buffer - The PDF file buffer
 * @returns {Promise<string>} Extracted plain text
 */
async function extractFromPDF(buffer) {
  const data = await pdfParse(buffer);
  return data.text;
}

/**
 * Fetch a URL and extract readable text content (strip HTML, scripts, styles, nav, etc.).
 * @param {string} url - The URL to scrape
 * @returns {Promise<string>} Extracted plain text
 */
async function extractFromURL(url) {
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
  return $('body').text().replace(/\s+/g, ' ').trim();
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
