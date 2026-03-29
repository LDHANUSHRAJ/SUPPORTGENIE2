const { RecursiveCharacterTextSplitter } = require('@langchain/textsplitters');

/**
 * Split text into overlapping chunks suitable for embedding.
 *
 * @param {string} text - The full document text
 * @param {object} [options]
 * @param {number} [options.chunkSize=500]    - Target chunk size in characters (~tokens)
 * @param {number} [options.chunkOverlap=50]  - Overlap between consecutive chunks
 * @returns {Promise<string[]>} Array of chunk strings
 */
async function chunkText(text, { chunkSize = 500, chunkOverlap = 50 } = {}) {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize,
    chunkOverlap,
  });

  return await splitter.splitText(text);
}

module.exports = { chunkText };
