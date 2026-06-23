const express  = require('express');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const { v4: uuidv4 } = require('uuid');
const db       = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// ── Storage setup ─────────────────────────────────────────────
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename:    (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|pdf|xlsx|xls|doc|docx/;
    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    cb(null, allowed.test(ext));
  },
});

// POST /api/attachments/upload  (multipart: entity_type, entity_id, file)
router.post('/upload', verifyToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });
    const { entity_type, entity_id } = req.body;
    if (!entity_type || !entity_id) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, error: 'entity_type and entity_id are required' });
    }

    const attachment_id = uuidv4();
    await db.execute(
      `INSERT INTO attachments
       (attachment_id, entity_type, entity_id, file_name, file_path, file_size, mime_type, uploaded_by)
       VALUES (?,?,?,?,?,?,?,?)`,
      [attachment_id, entity_type, entity_id,
       req.file.originalname, req.file.filename,
       req.file.size, req.file.mimetype, req.user.userId]
    );
    res.status(201).json({ success: true, attachment_id, file_name: req.file.originalname });
  } catch (err) {
    if (req.file) try { fs.unlinkSync(req.file.path); } catch {}
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/attachments?entity_type=X&entity_id=Y
router.get('/', verifyToken, async (req, res) => {
  try {
    const { entity_type, entity_id } = req.query;
    if (!entity_type || !entity_id) {
      return res.status(400).json({ success: false, error: 'entity_type and entity_id are required' });
    }
    const [rows] = await db.execute(
      `SELECT a.*, u.name AS uploader_name
       FROM attachments a
       LEFT JOIN users u ON a.uploaded_by = u.user_id
       WHERE a.entity_type = ? AND a.entity_id = ?
       ORDER BY a.uploaded_at DESC`,
      [entity_type, entity_id]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/attachments/:id/download  (supports ?token= for browser download links)
router.get('/:id/download', async (req, res) => {
  try {
    // Flexible auth for download links
    let token = req.query.token;
    if (!token) {
      const auth = req.headers.authorization;
      if (auth?.startsWith('Bearer ')) token = auth.slice(7);
    }
    if (!token) return res.status(401).json({ success: false, error: 'No token' });
    const jwt = require('jsonwebtoken');
    try {
      jwt.verify(token, process.env.JWT_SECRET || 'default_fallback_secret');
    } catch {
      return res.status(401).json({ success: false, error: 'Invalid token' });
    }

    const [[att]] = await db.execute('SELECT * FROM attachments WHERE attachment_id = ?', [req.params.id]);
    if (!att) return res.status(404).json({ success: false, error: 'Not found' });
    const filePath = path.join(UPLOAD_DIR, att.file_path);
    if (!fs.existsSync(filePath)) return res.status(404).json({ success: false, error: 'File not found on server' });
    res.download(filePath, att.file_name);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/attachments/:id
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const [[att]] = await db.execute('SELECT * FROM attachments WHERE attachment_id = ?', [req.params.id]);
    if (!att) return res.status(404).json({ success: false, error: 'Not found' });
    const filePath = path.join(UPLOAD_DIR, att.file_path);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await db.execute('DELETE FROM attachments WHERE attachment_id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
