const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/projects/:id/daily-logs
router.get('/:id/daily-logs', verifyToken, async (req, res) => {
  try {
    const { from, to, limit = 30, offset = 0 } = req.query;
    let query = `SELECT l.*, u.name AS logged_by_name
                 FROM daily_logs l
                 LEFT JOIN users u ON l.logged_by = u.user_id
                 WHERE l.project_id = ?`;
    const params = [req.params.id];
    if (from) { query += ' AND l.log_date >= ?'; params.push(from); }
    if (to)   { query += ' AND l.log_date <= ?'; params.push(to); }
    query += ' ORDER BY l.log_date DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await db.execute(query, params);
    const [[{ total }]] = await db.execute(
      'SELECT COUNT(*) AS total FROM daily_logs WHERE project_id = ?', [req.params.id]
    );
    res.json({ success: true, data: rows, total });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/projects/:id/daily-logs
router.post('/:id/daily-logs', verifyToken, async (req, res) => {
  try {
    const { log_date, weather, manpower_count, equipment_deployed,
            work_summary, issues, boq_tags } = req.body;
    if (!log_date || !work_summary) {
      return res.status(400).json({ success: false, error: 'log_date and work_summary are required' });
    }
    const log_id = uuidv4();
    await db.execute(
      `INSERT INTO daily_logs
       (log_id, project_id, log_date, weather, manpower_count,
        equipment_deployed, work_summary, issues, boq_tags, logged_by)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [log_id, req.params.id, log_date, weather || null,
       manpower_count || 0, equipment_deployed || null,
       work_summary, issues || null,
       boq_tags ? JSON.stringify(boq_tags) : null,
       req.user.userId]
    );
    const [[log]] = await db.execute('SELECT * FROM daily_logs WHERE log_id = ?', [log_id]);
    res.status(201).json({ success: true, data: log });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/projects/:id/daily-logs/:logId
router.put('/:id/daily-logs/:logId', verifyToken, async (req, res) => {
  try {
    const { log_date, weather, manpower_count, equipment_deployed,
            work_summary, issues, boq_tags } = req.body;
    await db.execute(
      `UPDATE daily_logs SET
       log_date=?, weather=?, manpower_count=?,
       equipment_deployed=?, work_summary=?, issues=?, boq_tags=?
       WHERE log_id=? AND project_id=?`,
      [log_date, weather || null, manpower_count || 0,
       equipment_deployed || null, work_summary, issues || null,
       boq_tags ? JSON.stringify(boq_tags) : null,
       req.params.logId, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/projects/:id/daily-logs/:logId
router.delete('/:id/daily-logs/:logId', verifyToken, async (req, res) => {
  try {
    await db.execute(
      'DELETE FROM daily_logs WHERE log_id = ? AND project_id = ?',
      [req.params.logId, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
