const express = require('express');
const router = express.Router();
const { dbRun, dbGet, dbAll } = require('../db');

// GET all replied users
router.get('/', async (req, res) => {
  try {
    const users = await dbAll('SELECT * FROM replied_users ORDER BY replied_at DESC');
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// CHECK if user has been replied to
router.get('/check/:sender_id', async (req, res) => {
  try {
    const { sender_id } = req.params;
    const existing = await dbGet('SELECT * FROM replied_users WHERE sender_id = ?', [sender_id]);
    res.json({
      success: true,
      hasReplied: Boolean(existing),
      user: existing || null
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ADD replied user (enforces unique 1 reply per user rule)
router.post('/', async (req, res) => {
  try {
    const { sender_id, sender_name } = req.body;
    if (!sender_id) {
      return res.status(400).json({ success: false, error: 'sender_id wajib diisi' });
    }

    const existing = await dbGet('SELECT * FROM replied_users WHERE sender_id = ?', [sender_id]);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: `Pengirim ${sender_id} sudah pernah dibalas pada ${existing.replied_at}`,
        data: existing
      });
    }

    const result = await dbRun(
      'INSERT INTO replied_users (sender_id, sender_name, replied_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
      [sender_id, sender_name || 'Anonymous']
    );

    const newUser = await dbGet('SELECT * FROM replied_users WHERE id = ?', [result.id]);
    res.status(201).json({ success: true, data: newUser });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE all replied users (clear all / reset)
router.delete('/', async (req, res) => {
  try {
    await dbRun('DELETE FROM replied_users');
    res.json({ success: true, message: 'Semua riwayat pengirim berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE all replied users (explicit alias)
router.delete('/clear/all', async (req, res) => {
  try {
    await dbRun('DELETE FROM replied_users');
    res.json({ success: true, message: 'Semua riwayat pengirim berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE replied user (allows re-replying if user wants to reset a sender)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await dbGet('SELECT * FROM replied_users WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Data pengirim tidak ditemukan' });
    }

    await dbRun('DELETE FROM replied_users WHERE id = ?', [id]);
    res.json({ success: true, message: 'Data pengirim berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
