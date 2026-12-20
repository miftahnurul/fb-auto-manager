const express = require('express');
const router = express.Router();
const { dbRun, dbGet, dbAll } = require('../db');

// GET all settings as a key-value object
router.get('/', async (req, res) => {
  try {
    const rows = await dbAll('SELECT key, value FROM settings');
    const settings = {};
    rows.forEach(r => {
      if (r.value === 'true') settings[r.key] = true;
      else if (r.value === 'false') settings[r.key] = false;
      else if (!isNaN(Number(r.value)) && r.value.trim() !== '') settings[r.key] = Number(r.value);
      else settings[r.key] = r.value;
    });
    res.json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// UPDATE settings (supports bulk key-value object)
router.put('/', async (req, res) => {
  try {
    const updates = req.body;
    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({ success: false, error: 'Body harus berupa object setting' });
    }

    for (const [key, val] of Object.entries(updates)) {
      const stringVal = String(val);
      const existing = await dbGet('SELECT key FROM settings WHERE key = ?', [key]);
      if (existing) {
        await dbRun('UPDATE settings SET value = ? WHERE key = ?', [stringVal, key]);
      } else {
        await dbRun('INSERT INTO settings (key, value) VALUES (?, ?)', [key, stringVal]);
      }
    }

    const rows = await dbAll('SELECT key, value FROM settings');
    const settings = {};
    rows.forEach(r => {
      if (r.value === 'true') settings[r.key] = true;
      else if (r.value === 'false') settings[r.key] = false;
      else if (!isNaN(Number(r.value)) && r.value.trim() !== '') settings[r.key] = Number(r.value);
      else settings[r.key] = r.value;
    });

    res.json({ success: true, data: settings, message: 'Pengaturan berhasil disimpan' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET aggregated dashboard stats calculated from database
router.get('/stats', async (req, res) => {
  try {
    const totalPostsRow = await dbGet("SELECT COUNT(*) as count FROM posts WHERE status = 'posted'");
    const postsTodayRow = await dbGet(
      "SELECT COUNT(*) as count FROM posts WHERE status = 'posted' AND (DATE(posted_at) = DATE('now') OR DATE(created_at) = DATE('now'))"
    );
    const totalRepliesRow = await dbGet('SELECT COUNT(*) as count FROM replied_users');
    const repliesTodayRow = await dbGet(
      "SELECT COUNT(*) as count FROM replied_users WHERE DATE(replied_at) = DATE('now')"
    );

    const totalLogsRow = await dbGet('SELECT COUNT(*) as count FROM logs');
    const successLogsRow = await dbGet("SELECT COUNT(*) as count FROM logs WHERE status = 'sukses'");

    const totalLogs = totalLogsRow ? totalLogsRow.count : 0;
    const successLogs = successLogsRow ? successLogsRow.count : 0;
    const success_rate = totalLogs > 0 ? Math.round((successLogs / totalLogs) * 100) : 100;

    res.json({
      success: true,
      data: {
        posts_today: postsTodayRow ? postsTodayRow.count : 0,
        replies_today: repliesTodayRow ? repliesTodayRow.count : 0,
        total_posts: totalPostsRow ? totalPostsRow.count : 0,
        total_replies: totalRepliesRow ? totalRepliesRow.count : 0,
        success_rate
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST upload/save quote card avatar
router.post('/avatar', async (req, res) => {
  try {
    const { saveBase64Image } = require('../utils/quoteCardGenerator');
    const { dataUrl } = req.body;
    if (!dataUrl) {
      return res.status(400).json({ success: false, error: 'Data URL avatar diperlukan' });
    }

    const { relativePath } = saveBase64Image(dataUrl, 'avatar');
    await dbRun('UPDATE settings SET value = ? WHERE key = ?', [relativePath, 'quote_author_avatar']);

    res.json({
      success: true,
      data: { avatar_url: relativePath },
      message: 'Foto profil kartu kutipan berhasil diperbarui'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
