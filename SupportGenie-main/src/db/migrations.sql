-- ============================================================
-- SupportGenie — Database Migration
-- Run: node src/db/migrate.js
-- ============================================================

-- Enable pgvector extension (must be enabled in Supabase Dashboard first)
CREATE EXTENSION IF NOT EXISTS vector;

-- ──────────────────────────────────────────────
-- Customers table
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  api_token TEXT UNIQUE NOT NULL DEFAULT 'sk_live_' || gen_random_uuid()::text,
  company_name TEXT,
  plan TEXT DEFAULT 'free',
  created_at TIMESTAMP DEFAULT NOW()
);

-- ──────────────────────────────────────────────
-- Documents table (metadata only)
-- ──────────────────────────────────────────────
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

-- ──────────────────────────────────────────────
-- Chunks table (text + vector embedding)
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding VECTOR(1536),
  chunk_index INT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- NOTE: ivfflat index requires data to build (at least 100 rows).
-- We use HNSW instead which works on empty tables.
-- If this fails, it's likely because pgvector extension isn't enabled.
CREATE INDEX IF NOT EXISTS chunks_embedding_idx
  ON chunks USING hnsw (embedding vector_cosine_ops);

-- ──────────────────────────────────────────────
-- Seed a test customer for local development
-- ──────────────────────────────────────────────
INSERT INTO customers (email, company_name, api_token)
VALUES ('test@cyclecorp.in', 'Cycle Corp', 'sk_live_test_token_123')
ON CONFLICT (email) DO NOTHING;
