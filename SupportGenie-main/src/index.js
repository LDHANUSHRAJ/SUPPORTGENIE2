require('dotenv').config();

const express = require('express');
const cors = require('cors');
const app = express();

// ── CORS ─────────────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    if (process.env.NODE_ENV !== 'production') return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

const supabase = require('./db/client');
const documentRoutes = require('./routes/documents');

// ── Body parsers ─────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Request logging ──────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// ── Health check ─────────────────────────────────────────────
app.get('/health', async (_req, res) => {
  try {
    const { error } = await supabase.from('customers').select('count').limit(1);
    const dbOk = !error;
    res.json({
      status: dbOk ? 'ok' : 'degraded',
      service: 'supportgenie-ingestion',
      database: dbOk ? 'connected' : `error: ${error?.message}`,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.json({ status: 'degraded', service: 'supportgenie-ingestion', database: 'error', timestamp: new Date().toISOString() });
  }
});

// ── Routes ───────────────────────────────────────────────────
app.use('/api/documents', documentRoutes);

// ── Global error handler ─────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

// ── Start ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`\n🚀 SupportGenie API running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   Docs:   http://localhost:${PORT}/api/documents\n`);
});

module.exports = app;
