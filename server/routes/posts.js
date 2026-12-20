const express = require('express');
const router = express.Router();
const { dbRun, dbGet, dbAll } = require('../db');

// GET all posts with optional status filter
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    let sql = 'SELECT * FROM posts';
    const params = [];

    if (status && status !== 'all') {
      sql += ' WHERE status = ?';
      params.push(status);
    }
    sql += ' ORDER BY id DESC';

    const posts = await dbAll(sql, params);
    res.json({ success: true, data: posts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET next available schedule time with 10-15 minute gap
router.get('/schedule/next', async (req, res) => {
  try {
    const { getNextAvailableScheduleTime } = require('../utils/schedulerHelper');
    const scheduleInfo = await getNextAvailableScheduleTime();
    res.json({ success: true, data: scheduleInfo });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST auto-schedule all drafts with 10-15 minute gap
router.post('/schedule/auto-drafts', async (req, res) => {
  try {
    const { getNextAvailableScheduleTime } = require('../utils/schedulerHelper');
    const drafts = await dbAll("SELECT id, content FROM posts WHERE status = 'draft' ORDER BY id ASC");
    if (drafts.length === 0) {
      return res.json({ success: true, count: 0, message: 'Tidak ada draft yang perlu dijadwalkan' });
    }

    const scheduledList = [];
    for (const draft of drafts) {
      const scheduleInfo = await getNextAvailableScheduleTime();
      await dbRun(
        "UPDATE posts SET status = 'scheduled', scheduled_at = ? WHERE id = ?",
        [scheduleInfo.formatted, draft.id]
      );
      scheduledList.push({
        id: draft.id,
        scheduled_at: scheduleInfo.formatted,
        gapMinutes: scheduleInfo.gapMinutes
      });
    }

    await dbRun(
      'INSERT INTO logs (type, status, message) VALUES (?, ?, ?)',
      ['post', 'sukses', `Auto-jadwal ${scheduledList.length} draft berhasil dengan selisih 10-15 menit`]
    );

    res.json({
      success: true,
      count: scheduledList.length,
      data: scheduledList,
      message: `${scheduledList.length} draft berhasil dijadwalkan otomatis dengan selisih 10-15 menit!`
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single post
router.get('/:id', async (req, res) => {
  try {
    const post = await dbGet('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Konten tidak ditemukan' });
    }
    res.json({ success: true, data: post });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// CREATE post
router.post('/', async (req, res) => {
  try {
    const { content, status = 'draft', scheduled_at = null, source = 'manual', image_path = null, quote_text = null } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: 'Konten tidak boleh kosong' });
    }

    const result = await dbRun(
      'INSERT INTO posts (content, status, scheduled_at, source, image_path, quote_text) VALUES (?, ?, ?, ?, ?, ?)',
      [content.trim(), status, scheduled_at || null, source, image_path || null, quote_text || null]
    );

    const newPost = await dbGet('SELECT * FROM posts WHERE id = ?', [result.id]);
    res.status(201).json({ success: true, data: newPost });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// UPDATE post
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await dbGet('SELECT * FROM posts WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Konten tidak ditemukan' });
    }

    const content = req.body.content !== undefined ? req.body.content : existing.content;
    const status = req.body.status !== undefined ? req.body.status : existing.status;
    const scheduled_at = req.body.scheduled_at !== undefined ? req.body.scheduled_at : existing.scheduled_at;
    const posted_at = req.body.posted_at !== undefined ? req.body.posted_at : existing.posted_at;
    const image_path = req.body.image_path !== undefined ? req.body.image_path : existing.image_path;
    const quote_text = req.body.quote_text !== undefined ? req.body.quote_text : existing.quote_text;

    await dbRun(
      'UPDATE posts SET content = ?, status = ?, scheduled_at = ?, posted_at = ?, image_path = ?, quote_text = ? WHERE id = ?',
      [content, status, scheduled_at, posted_at, image_path, quote_text, id]
    );

    const updated = await dbGet('SELECT * FROM posts WHERE id = ?', [id]);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE post
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await dbGet('SELECT * FROM posts WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Konten tidak ditemukan' });
    }

    await dbRun('DELETE FROM posts WHERE id = ?', [id]);
    res.json({ success: true, message: 'Konten berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUBLISH NOW via Playwright
router.post('/:id/publish-now', async (req, res) => {
  try {
    const { id } = req.params;
    const post = await dbGet('SELECT * FROM posts WHERE id = ?', [id]);
    if (!post) {
      return res.status(404).json({ success: false, error: 'Konten tidak ditemukan' });
    }

    try {
          } catch {}
    const { postToFacebook } = require('../automation/disabledAdapter');
    const result = await postToFacebook({
      postId: post.id,
      content: post.content,
      imagePath: post.image_path,
      applyDelay: false, // Instant publish saat ditekan manual oleh pengguna
      headless: true
    });

    if (result.success) {
      const updated = await dbGet('SELECT * FROM posts WHERE id = ?', [id]);

      // Jalankan auto reply terpadu setelah publikasi jika opsi aktif
      try {
        const replySettings = await dbGet('SELECT is_active, trigger_after_post FROM reply_settings WHERE id = 1');
        if (replySettings && replySettings.is_active && replySettings.trigger_after_post) {
          const { checkAndReplyMessages } = require('../automation/disabledAdapter');
          setTimeout(async () => {
            try {
              console.log('[Post Route] Menjalankan auto reply terpadu setelah postingan...');
              await checkAndReplyMessages({ applyDelay: true, headless: true, maxThreadsToCheck: 5 });
            } catch (err) {
              console.error('[Post Route Reply Error]:', err.message);
            }
          }, 4000);
        }
      } catch (e) {
        console.error('[Post Route Check Reply Settings Error]:', e.message);
      }

      res.json({ success: true, message: result.message, data: updated });
    } else {
      res.status(400).json({ success: false, error: result.error });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PROCESS NEXT SCHEDULED POST via Playwright
router.post('/process-scheduled', async (req, res) => {
  try {
    const { processNextScheduledPost } = require('../automation/disabledAdapter');
    const result = await processNextScheduledPost();
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
