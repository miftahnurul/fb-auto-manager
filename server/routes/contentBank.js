const express = require('express');
const router = express.Router();
const { dbRun, dbGet, dbAll } = require('../db');

// GET all items in content bank
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let sql = 'SELECT * FROM content_bank';
    const params = [];
    const conditions = [];

    if (category && category !== 'all') {
      conditions.push('category = ?');
      params.push(category);
    }

    if (search) {
      conditions.push('content LIKE ?');
      params.push(`%${search}%`);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY id DESC';

    const items = await dbAll(sql, params);
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// CREATE item in content bank
router.post('/', async (req, res) => {
  try {
    const { content, category = 'Umum', source = 'manual' } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: 'Konten tidak boleh kosong' });
    }

    const result = await dbRun(
      'INSERT INTO content_bank (content, category, source) VALUES (?, ?, ?)',
      [content.trim(), category.trim() || 'Umum', source]
    );

    const newItem = await dbGet('SELECT * FROM content_bank WHERE id = ?', [result.id]);
    res.status(201).json({ success: true, data: newItem });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// UPDATE item in content bank
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await dbGet('SELECT * FROM content_bank WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Item bank konten tidak ditemukan' });
    }

    const content = req.body.content !== undefined ? req.body.content : existing.content;
    const category = req.body.category !== undefined ? req.body.category : existing.category;

    await dbRun(
      'UPDATE content_bank SET content = ?, category = ? WHERE id = ?',
      [content, category, id]
    );

    const updated = await dbGet('SELECT * FROM content_bank WHERE id = ?', [id]);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE item in content bank
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await dbGet('SELECT * FROM content_bank WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Item bank konten tidak ditemukan' });
    }

    await dbRun('DELETE FROM content_bank WHERE id = ?', [id]);
    res.json({ success: true, message: 'Item bank konten berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
