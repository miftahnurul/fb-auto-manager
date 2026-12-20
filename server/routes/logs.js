const express = require('express');
const router = express.Router();
const { dbRun, dbGet, dbAll } = require('../db');

// GET logs with optional filters
router.get('/', async (req, res) => {
  try {
    const { type, status, date } = req.query;
    let sql = 'SELECT * FROM logs';
    const params = [];
    const conditions = [];

    if (type && type !== 'all') {
      conditions.push('type = ?');
      params.push(type);
    }

    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (date) {
      conditions.push("DATE(created_at) = DATE(?)");
      params.push(date);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY id DESC';

    const logs = await dbAll(sql, params);
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// CREATE log entry
router.post('/', async (req, res) => {
  try {
    const { type, status, message } = req.body;
    if (!type || !status || !message) {
      return res.status(400).json({ success: false, error: 'type, status, dan message wajib diisi' });
    }

    const result = await dbRun(
      'INSERT INTO logs (type, status, message, created_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)',
      [type, status, message]
    );

    const newLog = await dbGet('SELECT * FROM logs WHERE id = ?', [result.id]);
    res.status(201).json({ success: true, data: newLog });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// CLEAR all logs
router.delete('/', async (req, res) => {
  try {
    await dbRun('DELETE FROM logs');
    res.json({ success: true, message: 'Semua log berhasil dibersihkan' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
