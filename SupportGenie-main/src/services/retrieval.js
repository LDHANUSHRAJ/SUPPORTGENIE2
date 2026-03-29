const db = require('../db/client');
const { generateEmbedding } = require('./embedder');

/**
 * Retrieve the most relevant text chunks for a given query from a customer's
 * knowledge base using pgvector cosine similarity search.
 *
 * This is the function that Sandra's chat API imports and calls every time
 * a user asks a question.
 *
 * @param {string} customerId - UUID of the customer
 * @param {string} query      - The user's natural-language query
 * @param {number} [topK=5]   - Number of top results to return
 * @returns {Promise<string[]>} Array of the most relevant chunk content strings
 *
 * @example
 *   const chunks = await retrieveRelevantChunks(
 *     '550e8400-e29b-41d4-a716-446655440000',
 *     'How do I reset my password?',
 *     5
 *   );
 *   // chunks → ["To reset your password, go to Settings…", …]
 */
async function retrieveRelevantChunks(customerId, query, topK = 5) {
  // 1. Convert the query text into an embedding vector
  const queryEmbedding = await generateEmbedding(query);

  // 2. Format as pgvector literal: '[0.1,0.2,…]'
  const vectorString = '[' + queryEmbedding.join(',') + ']';

  // 3. Run cosine similarity search using the <=> distance operator
  const result = await db.query(
    `SELECT content, chunk_index, 
            (embedding <=> $2::vector) AS distance
     FROM chunks
     WHERE customer_id = $1
     ORDER BY embedding <=> $2::vector
     LIMIT $3`,
    [customerId, vectorString, topK]
  );

  return result.rows.map((r) => r.content);
}

module.exports = { retrieveRelevantChunks };
