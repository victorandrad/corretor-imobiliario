import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { mkdir } from 'fs/promises';
import path from 'path';
import { createHash } from 'crypto';
import { fileURLToPath } from 'url';
import pool from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Config ────────────────────────────────────────────────────────────────────
const PORT       = Number(process.env.PORT)       || 4000;
const PASSWORD   = process.env.ADMIN_PASSWORD     || 'admin123';
const SECRET     = process.env.ADMIN_SECRET       || 'np-salto-2024';
const UPLOAD_DIR = process.env.UPLOAD_DIR         || path.join(__dirname, 'uploads');
const ORIGINS    = (process.env.ALLOWED_ORIGINS   || 'http://localhost:3000').split(',').map(s => s.trim());
const ALLOWED_EXT = /\.(jpe?g|png|webp|avif|gif)$/i;

// ── Auth ──────────────────────────────────────────────────────────────────────
const validToken = () => createHash('sha256').update(PASSWORD + SECRET).digest('hex');
const bearerOf   = (req) => req.headers.authorization?.replace(/^Bearer\s+/i, '') ?? '';

function auth(req, res, next) {
  if (bearerOf(req) !== validToken()) return res.status(401).json({ error: 'Não autorizado.' });
  next();
}

// ── App ───────────────────────────────────────────────────────────────────────
const app = express();

app.use(express.json({ limit: '2mb' }));
app.use(cors({ origin: ORIGINS, credentials: true }));

// Serve uploaded files with long-lived cache
app.use('/uploads', express.static(UPLOAD_DIR, {
  maxAge: '365d',
  immutable: true,
  etag: true,
}));

// ── Health ────────────────────────────────────────────────────────────────────
app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: 'connected' });
  } catch {
    res.status(503).json({ ok: false, db: 'unreachable' });
  }
});

// ── Auth routes ───────────────────────────────────────────────────────────────
app.post('/api/auth', (req, res) => {
  if (req.body?.password !== PASSWORD) {
    return res.status(401).json({ error: 'Senha incorreta.' });
  }
  res.json({ token: validToken() });
});

app.get('/api/auth', auth, (_req, res) => res.json({ ok: true }));

// ── Content routes ────────────────────────────────────────────────────────────
app.get('/api/content', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT content FROM site_content WHERE id = 1');
    if (!rows.length) return res.status(404).json({ error: 'Conteúdo não encontrado.' });
    res.json(rows[0].content);
  } catch (err) {
    console.error('content read error:', err);
    res.status(500).json({ error: 'Erro ao ler conteúdo.' });
  }
});

app.post('/api/content', auth, async (req, res) => {
  try {
    await pool.query(`
      INSERT INTO site_content (id, content, updated_at)
      VALUES (1, $1, NOW())
      ON CONFLICT (id) DO UPDATE SET content = $1, updated_at = NOW()
    `, [req.body]);
    res.json({ ok: true });
  } catch (err) {
    console.error('content write error:', err);
    res.status(500).json({ error: 'Erro ao salvar conteúdo.' });
  }
});

// ── Upload route ──────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    await mkdir(UPLOAD_DIR, { recursive: true });
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, ALLOWED_EXT.test(file.originalname)),
});

app.post('/api/upload', auth, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Arquivo inválido ou ausente.' });
  try {
    await pool.query(
      `INSERT INTO uploads (filename, original_name, size_bytes)
       VALUES ($1, $2, $3) ON CONFLICT (filename) DO NOTHING`,
      [req.file.filename, req.file.originalname, req.file.size]
    );
    res.json({ url: `/uploads/${req.file.filename}` });
  } catch (err) {
    console.error('upload db error:', err);
    res.status(500).json({ error: 'Erro ao registrar upload.' });
  }
});

// Listar uploads (para uso futuro no painel)
app.get('/api/uploads-list', auth, async (_req, res) => {
  const { rows } = await pool.query(
    'SELECT filename, original_name, size_bytes, created_at FROM uploads ORDER BY created_at DESC'
  );
  res.json(rows);
});

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => console.log(`API rodando em :${PORT}`));
