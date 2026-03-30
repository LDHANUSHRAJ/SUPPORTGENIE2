const express = require('express');
const multer = require('multer');
const router = express.Router();

const supabase = require('../db/client');
const authenticate = require('../middleware/auth');
const { extractFromPDF, extractFromURL, extractFromText } = require('../services/extractor');
const { chunkText } = require('../services/chunker');
const { generateEmbedding } = require('../services/embedder');

// ── Multer config — store PDFs in memory ─────────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'), false);
  },
});

// All routes require authentication
router.use(authenticate);

// ── Helper: store chunks with embeddings ─────────────────────
async function storeChunks(documentId, customerId, chunks) {
  for (let i = 0; i < chunks.length; i++) {
    const embedding = await generateEmbedding(chunks[i]);

    const { error } = await supabase.from('chunks').insert({
      document_id: documentId,
      customer_id: customerId,
      content: chunks[i],
      embedding,          // Supabase JS auto-casts number[] → vector
      chunk_index: i,
    });

    if (error) throw new Error(`Failed to insert chunk ${i}: ${error.message}`);
  }

  // Mark document ready
  const { error: updateErr } = await supabase
    .from('documents')
    .update({ status: 'ready', chunk_count: chunks.length })
    .eq('id', documentId);

  if (updateErr) throw new Error(`Failed to update document status: ${updateErr.message}`);
}

// ──────────────────────────────────────────────────────────────
// POST /api/documents/upload-pdf
// ──────────────────────────────────────────────────────────────
router.post('/upload-pdf', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file provided. Use field name "file".' });
    }

    const customerId = req.customer.id;
    const filename = req.file.originalname;
    console.log(`📄 Processing PDF: ${filename}`);

    const rawText = await extractFromPDF(req.file.buffer);
    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract any text from the PDF.' });
    }

    const chunks = await chunkText(rawText);
    console.log(`   🔀 ${chunks.length} chunks created`);

    // Create document record
    const { data: newDoc, error: docErr } = await supabase
      .from('documents')
      .insert({ customer_id: customerId, filename, source_type: 'pdf', status: 'processing' })
      .select()
      .single();

    if (docErr) throw new Error(`DB insert failed: ${docErr.message}`);
    console.log(`   💾 Document created: ${newDoc.id}`);

    // Store chunks
    await storeChunks(newDoc.id, customerId, chunks);

    // Fetch updated doc
    const { data: updated } = await supabase
      .from('documents')
      .select('id, filename, source_url, source_type, status, chunk_count, created_at')
      .eq('id', newDoc.id)
      .single();

    console.log(`   ✅ PDF stored in Supabase`);
    res.status(201).json({ message: 'PDF processed successfully', document: updated, chunks_created: chunks.length });
  } catch (err) {
    console.error('upload-pdf error:', err);
    res.status(500).json({ error: 'Failed to process PDF', details: err.message });
  }
});

// ──────────────────────────────────────────────────────────────
// POST /api/documents/add-url
// ──────────────────────────────────────────────────────────────
router.post('/add-url', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'Missing required field: url' });

    const customerId = req.customer.id;
    console.log(`🔗 Processing URL: ${url}`);

    const rawText = await extractFromURL(url);
    if (!rawText || rawText.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract any text from the URL.' });
    }

    const chunks = await chunkText(rawText);
    console.log(`   🔀 ${chunks.length} chunks created`);

    // Create document record
    const { data: newDoc, error: docErr } = await supabase
      .from('documents')
      .insert({ customer_id: customerId, source_url: url, source_type: 'url', status: 'processing' })
      .select()
      .single();

    if (docErr) throw new Error(`DB insert failed: ${docErr.message}`);
    console.log(`   💾 Document created: ${newDoc.id}`);

    // Store chunks
    await storeChunks(newDoc.id, customerId, chunks);

    // Fetch updated doc
    const { data: updated } = await supabase
      .from('documents')
      .select('id, filename, source_url, source_type, status, chunk_count, created_at')
      .eq('id', newDoc.id)
      .single();

    console.log(`   ✅ URL stored in Supabase`);
    res.status(201).json({ message: 'URL processed successfully', document: updated, chunks_created: chunks.length });
  } catch (err) {
    console.error('add-url error:', err);
    res.status(500).json({ error: 'Failed to process URL', details: err.message });
  }
});

// ──────────────────────────────────────────────────────────────
// POST /api/documents/add-text
// ──────────────────────────────────────────────────────────────
router.post('/add-text', async (req, res) => {
  try {
    const { text, title } = req.body;
    if (!text) return res.status(400).json({ error: 'Missing required field: text' });

    const customerId = req.customer.id;
    const docTitle = title || 'Untitled';
    console.log(`📝 Processing text: "${docTitle}"`);

    const rawText = await extractFromText(text);
    if (!rawText.length) return res.status(400).json({ error: 'Text is empty after trimming.' });

    const chunks = await chunkText(rawText);

    const { data: newDoc, error: docErr } = await supabase
      .from('documents')
      .insert({ customer_id: customerId, filename: docTitle, source_type: 'text', status: 'processing' })
      .select()
      .single();

    if (docErr) throw new Error(`DB insert failed: ${docErr.message}`);

    await storeChunks(newDoc.id, customerId, chunks);

    const { data: updated } = await supabase
      .from('documents')
      .select('id, filename, source_url, source_type, status, chunk_count, created_at')
      .eq('id', newDoc.id)
      .single();

    res.status(201).json({ message: 'Text processed successfully', document: updated, chunks_created: chunks.length });
  } catch (err) {
    console.error('add-text error:', err);
    res.status(500).json({ error: 'Failed to process text', details: err.message });
  }
});

// ──────────────────────────────────────────────────────────────
// GET /api/documents
// ──────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const customerId = req.customer.id;

    const { data: documents, error } = await supabase
      .from('documents')
      .select('id, filename, source_url, source_type, status, chunk_count, created_at')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);

    res.json({ count: documents.length, documents });
  } catch (err) {
    console.error('list-documents error:', err);
    res.status(500).json({ error: 'Failed to list documents', details: err.message });
  }
});

// ──────────────────────────────────────────────────────────────
// DELETE /api/documents/:id
// ──────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const customerId = req.customer.id;
    const documentId = req.params.id;

    // Verify ownership
    const { data: doc, error: checkErr } = await supabase
      .from('documents')
      .select('id')
      .eq('id', documentId)
      .eq('customer_id', customerId)
      .single();

    if (checkErr || !doc) {
      return res.status(404).json({ error: 'Document not found or does not belong to you' });
    }

    // Delete — chunks cascade
    const { error: delErr } = await supabase
      .from('documents')
      .delete()
      .eq('id', documentId);

    if (delErr) throw new Error(delErr.message);

    res.json({ message: 'Document and all its chunks deleted', document_id: documentId });
  } catch (err) {
    console.error('delete-document error:', err);
    res.status(500).json({ error: 'Failed to delete document', details: err.message });
  }
});

module.exports = router;
