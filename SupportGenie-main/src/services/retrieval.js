const supabase = require('../db/client');
const { generateEmbedding } = require('./embedder');

/**
 * Retrieve the most relevant text chunks for a given query
 * using Supabase's vector similarity search via RPC.
 * Requires the match_chunks() function in supabase_setup.sql to be created.
 */
async function retrieveRelevantChunks(customerId, query, topK = 5) {
  const queryEmbedding = await generateEmbedding(query);

  const { data, error } = await supabase.rpc('match_chunks', {
    query_embedding: queryEmbedding,
    match_customer_id: customerId,
    match_count: topK,
  });

  if (error) {
    throw new Error(`Vector search failed: ${error.message}`);
  }

  return (data || []).map((r) => r.content);
}

module.exports = { retrieveRelevantChunks };
