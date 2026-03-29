prajeeth-ingestion
# SupportGenie — Document Ingestion & Vector Pipeline

Backend pipeline that ingests customer documents (PDFs, URLs, plain text), chunks them, generates vector embeddings, and stores them in PostgreSQL with pgvector for similarity search.

**Author:** Prajeet — Cycle Success  
**Branch:** `feature/prajeet-ingestion`

---

## Architecture

```
Document Upload → Text Extraction → Chunking → Embedding → PostgreSQL + pgvector
                                                                  ↓
                                              retrieveRelevantChunks() ← Sandra's Chat API
```

## Prerequisites

- **Node.js** ≥ 18
- **PostgreSQL** ≥ 15 with [pgvector](https://github.com/pgvector/pgvector) extension installed
- **OpenAI API key** (optional — falls back to mock embeddings for local dev)

## Setup

### 1. Clone & install

```bash
git checkout feature/prajeet-ingestion
cd supportgenie
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your database URL and (optionally) API keys
```

### 3. Create database & run migrations

```bash
createdb supportgenie
psql -d supportgenie -f src/db/migrations.sql
```

This creates the `customers`, `documents`, and `chunks` tables, enables pgvector, and seeds a test customer:

| Email | Company | API Token |
|---|---|---|
| test@cyclecorp.in | Cycle Corp | `sk_live_test_token_123` |

### 4. Start the server

```bash
npm run dev
```

Server starts at `http://localhost:3000`.

---

## API Endpoints

All endpoints require `Authorization: Bearer <api_token>` header.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/documents/upload-pdf` | Upload a PDF file (multipart, field: `file`) |
| `POST` | `/api/documents/add-url` | Scrape a URL → `{ "url": "..." }` |
| `POST` | `/api/documents/add-text` | Ingest plain text → `{ "text": "...", "title": "..." }` |
| `GET` | `/api/documents` | List all documents for the authenticated customer |
| `DELETE` | `/api/documents/:id` | Delete a document and all its chunks |

### Quick test (add text)

```bash
curl -X POST http://localhost:3000/api/documents/add-text \
  -H "Authorization: Bearer sk_live_test_token_123" \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Doc", "text": "This is a test document for SupportGenie."}'
```

---

## Retrieval Function (for Sandra's Chat API)

```javascript
const { retrieveRelevantChunks } = require('./src/services/retrieval');

// Returns top 5 most relevant chunks for the query
const chunks = await retrieveRelevantChunks(customerId, 'How do I reset my password?', 5);
```

---

## Testing

Open `requests.http` in VS Code with the [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) extension and run each request.

---

## File Structure

```
src/
├── index.js                 ← Express app entry point
├── routes/documents.js      ← All 5 API endpoints
├── services/
│   ├── extractor.js         ← PDF / URL / text extraction
│   ├── chunker.js           ← LangChain text splitting
│   ├── embedder.js          ← Embedding generation (OpenAI / mock)
│   └── retrieval.js         ← retrieveRelevantChunks() — Sandra imports this
├── db/
│   ├── client.js            ← PostgreSQL connection pool
│   └── migrations.sql       ← CREATE TABLE statements
└── middleware/auth.js       ← Bearer token auth
```
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
 main
