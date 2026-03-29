const express = require('express');
const multer = require('multer');
const router = express.Router();

const db = require('../db/client');
const authenticate = require('../middleware/auth');
const { extractFromPDF, extractFromURL, extractFromText } = require('../services/extractor');
const { chunkText } = require('../services/chunker');
const { generateEmbedding } = require('../services/embedder');

// ── Multer config — store PDFs in memory ─────────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB max
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
});

// All routes require authentication
router.use(authenticate);

// ──────────────────────────────────────────────────────────────
// POST /api/documents/upload-pdf
// Accept a PDF file, extract text, chunk, embed, store
// ──────────────────────────────────────────────────────────────
router.post('/upload-pdf', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file provided. Upload a file with field name "file".' });
    }

    const customerId = req.customer.id;
    const filename = req.file.originalname;

    // 1. Extract text from PDF buffer
    const rawText = await extractFromPDF(req.file.buffer);

    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract any text from the PDF.' });
    }

    // 2. Create document record
    const docResult = await db.query(
      `INSERT INTO documents (customer_id, filename, source_type, status)
       VALUES ($1, $2, 'pdf', 'processing')
       RETURNING id`,
      [customerId, filename]
    );
    const documentId = docResult.rows[0].id;

    // 3. Chunk the text
    const chunks = await chunkText(rawText);

    // 4. Embed and store each chunk
    for (let i = 0; i < chunks.length; i++) {
      const embedding = await generateEmbedding(chunks[i]);
      const vectorString = '[' + embedding.join(',') + ']';

      await db.query(
        `INSERT INTO chunks (document_id, customer_id, content, embedding, chunk_index)
         VALUES ($1, $2, $3, $4::vector, $5)`,
        [documentId, customerId, chunks[i], vectorString, i]
      );
    }

    // 5. Update document status
    await db.query(
      `UPDATE documents SET status = 'ready', chunk_count = $1 WHERE id = $2`,
      [chunks.length, documentId]
    );

    res.status(201).json({
      message: 'PDF processed successfully',
      document_id: documentId,
      filename,
      chunks_created: chunks.length,
    });
  } catch (err) {
    console.error('upload-pdf error:', err);
    res.status(500).json({ error: 'Failed to process PDF', details: err.message });
  }
});

// ──────────────────────────────────────────────────────────────
// POST /api/documents/add-url
// Scrape a URL, extract text, chunk, embed, store
// ──────────────────────────────────────────────────────────────
router.post('/add-url', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'Missing required field: url' });
    }

    const customerId = req.customer.id;

    // 1. Extract text from URL
    const rawText = await extractFromURL(url);

    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract any text from the URL.' });
    }

    // 2. Create document record
    const docResult = await db.query(
      `INSERT INTO documents (customer_id, source_url, source_type, status)
       VALUES ($1, $2, 'url', 'processing')
       RETURNING id`,
      [customerId, url]
    );
    const documentId = docResult.rows[0].id;

    // 3. Chunk the text
    const chunks = await chunkText(rawText);

    // 4. Embed and store each chunk
    for (let i = 0; i < chunks.length; i++) {
      const embedding = await generateEmbedding(chunks[i]);
      const vectorString = '[' + embedding.join(',') + ']';

      await db.query(
        `INSERT INTO chunks (document_id, customer_id, content, embedding, chunk_index)
         VALUES ($1, $2, $3, $4::vector, $5)`,
        [documentId, customerId, chunks[i], vectorString, i]
      );
    }

    // 5. Update document status
    await db.query(
      `UPDATE documents SET status = 'ready', chunk_count = $1 WHERE id = $2`,
      [chunks.length, documentId]
    );

    res.status(201).json({
      message: 'URL processed successfully',
      document_id: documentId,
      source_url: url,
      chunks_created: chunks.length,
    });
  } catch (err) {
    console.error('add-url error:', err);
    res.status(500).json({ error: 'Failed to process URL', details: err.message });
  }
});

// ──────────────────────────────────────────────────────────────
// POST /api/documents/add-text
// Accept raw text, chunk, embed, store
// ──────────────────────────────────────────────────────────────
router.post('/add-text', async (req, res) => {
  try {
    const { text, title } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Missing required field: text' });
    }

    const customerId = req.customer.id;

    // 1. Clean the text
    const rawText = await extractFromText(text);

    if (rawText.length === 0) {
      return res.status(400).json({ error: 'Provided text is empty after trimming.' });
    }

    // 2. Create document record
    const docResult = await db.query(
      `INSERT INTO documents (customer_id, filename, source_type, status)
       VALUES ($1, $2, 'text', 'processing')
       RETURNING id`,
      [customerId, title || 'Untitled']
    );
    const documentId = docResult.rows[0].id;

    // 3. Chunk the text
    const chunks = await chunkText(rawText);

    // 4. Embed and store each chunk
    for (let i = 0; i < chunks.length; i++) {
      const embedding = await generateEmbedding(chunks[i]);
      const vectorString = '[' + embedding.join(',') + ']';

      await db.query(
        `INSERT INTO chunks (document_id, customer_id, content, embedding, chunk_index)
         VALUES ($1, $2, $3, $4::vector, $5)`,
        [documentId, customerId, chunks[i], vectorString, i]
      );
    }

    // 5. Update document status
    await db.query(
      `UPDATE documents SET status = 'ready', chunk_count = $1 WHERE id = $2`,
      [chunks.length, documentId]
    );

    res.status(201).json({
      message: 'Text processed successfully',
      document_id: documentId,
      title: title || 'Untitled',
      chunks_created: chunks.length,
    });
  } catch (err) {
    console.error('add-text error:', err);
    res.status(500).json({ error: 'Failed to process text', details: err.message });
  }
});

// ──────────────────────────────────────────────────────────────
// GET /api/documents
// List all documents for the authenticated customer
// ──────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const customerId = req.customer.id;

    const result = await db.query(
      `SELECT id, filename, source_url, source_type, status, chunk_count, created_at
       FROM documents
       WHERE customer_id = $1
       ORDER BY created_at DESC`,
      [customerId]
    );

    res.json({
      count: result.rows.length,
      documents: result.rows,
    });
  } catch (err) {
    console.error('list-documents error:', err);
    res.status(500).json({ error: 'Failed to list documents', details: err.message });
  }
});

// ──────────────────────────────────────────────────────────────
// DELETE /api/documents/:id
// Delete a document and all its chunks (cascade)
// ──────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const customerId = req.customer.id;
    const documentId = req.params.id;

    // Verify the document belongs to this customer
    const docCheck = await db.query(
      'SELECT id FROM documents WHERE id = $1 AND customer_id = $2',
      [documentId, customerId]
    );

    if (docCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Document not found or does not belong to you' });
    }

    // Delete — chunks are removed via ON DELETE CASCADE
    await db.query('DELETE FROM documents WHERE id = $1', [documentId]);

    res.json({ message: 'Document and all its chunks deleted', document_id: documentId });
  } catch (err) {
    console.error('delete-document error:', err);
    res.status(500).json({ error: 'Failed to delete document', details: err.message });
  }
});

module.exports = router;
