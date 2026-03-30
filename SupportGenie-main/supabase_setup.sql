-- ============================================================
-- SupportGenie — Supabase Setup SQL
-- Run this ENTIRE file in: Supabase Dashboard → SQL Editor → New Query → Paste → Run
-- ============================================================

-- 1. Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Customers table
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  api_token TEXT UNIQUE NOT NULL DEFAULT 'sk_live_' || gen_random_uuid()::text,
  company_name TEXT,
  plan TEXT DEFAULT 'free',
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Documents table
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  filename TEXT,
  source_url TEXT,
  source_type TEXT CHECK (source_type IN ('pdf', 'url', 'text')),
  status TEXT DEFAULT 'processing' CHECK (status IN ('processing', 'ready', 'error')),
  chunk_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4. Chunks table with vector embedding
CREATE TABLE IF NOT EXISTS chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding VECTOR(1536),
  chunk_index INT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. HNSW index for fast vector search (works on empty tables, unlike ivfflat)
CREATE INDEX IF NOT EXISTS chunks_embedding_hnsw_idx
  ON chunks USING hnsw (embedding vector_cosine_ops);

-- 6. RPC function for vector similarity search (called via supabase.rpc())
CREATE OR REPLACE FUNCTION match_chunks(
  query_embedding vector(1536),
  match_customer_id uuid,
  match_count int DEFAULT 5
)
RETURNS TABLE(content text, chunk_index int, distance float)
LANGUAGE sql STABLE AS $$
  SELECT content, chunk_index, (embedding <=> query_embedding) AS distance
  FROM chunks
  WHERE customer_id = match_customer_id
  ORDER BY embedding <=> query_embedding
  LIMIT match_count;
$$;

-- 7. Seed test customer for local development
INSERT INTO customers (email, company_name, api_token)
VALUES ('test@cyclecorp.in', 'Cycle Corp', 'sk_live_test_token_123')
ON CONFLICT (email) DO NOTHING;

-- Verify setup
SELECT 'customers' as table_name, count(*) FROM customers
UNION ALL
SELECT 'documents', count(*) FROM documents
UNION ALL
SELECT 'chunks', count(*) FROM chunks;
