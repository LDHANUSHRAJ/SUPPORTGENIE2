require('dotenv').config();

const EMBEDDING_DIM = 1536;

/**
 * Generate a 1536-dimensional embedding vector for the given text.
 *
 * Strategy:
 *   1. If OPENAI_API_KEY is set → use OpenAI text-embedding-3-small (1536 dims)
 *   2. Otherwise → return a deterministic mock vector (for local dev without API keys)
 *
 * @param {string} text - The text to embed
 * @returns {Promise<number[]>} 1536-dimensional float array
 */
async function generateEmbedding(text) {
  // ── OpenAI embeddings (Safe Version) ─────────────────────────
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_key_here') {
    try {
      const OpenAI = require('openai');
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: text,
      });

      return response.data[0].embedding;
    } catch (err) {
      console.error('OpenAI processing skipped (Key invalid or error):', err.message);
    }
  }

  // ── Mock embeddings for local dev ──────────────────────────
  console.warn('⚠  Using mock embeddings — set OPENAI_API_KEY for real vectors');
  return mockEmbedding(text);
}

/**
 * Deterministic-ish mock embedding based on text hash.
 * NOT suitable for production — only for local testing without API keys.
 */
function mockEmbedding(text) {
  let seed = 0;
  for (let i = 0; i < text.length; i++) {
    seed = ((seed << 5) - seed + text.charCodeAt(i)) | 0;
  }

  const vec = new Array(EMBEDDING_DIM);
  for (let i = 0; i < EMBEDDING_DIM; i++) {
    // Simple seeded PRNG (mulberry32)
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    vec[i] = ((t ^ (t >>> 14)) >>> 0) / 4294967296 * 2 - 1; // range [-1, 1]
  }
  return vec;
}

module.exports = { generateEmbedding, EMBEDDING_DIM };
