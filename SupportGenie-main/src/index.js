require('dotenv').config();

const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());

const documentRoutes = require('./routes/documents');

// ── Body parsers ─────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Health check ─────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'supportgenie-ingestion', timestamp: new Date().toISOString() });
});

// ── Mount document routes ────────────────────────────────────
app.use('/api/documents', documentRoutes);

// ── Global error handler ─────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

// ── Start server ─────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 SupportGenie Ingestion API running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health`);
  console.log(`   Documents:    http://localhost:${PORT}/api/documents\n`);
});

module.exports = app;
