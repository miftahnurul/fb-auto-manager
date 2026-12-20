const express = require('express');
const router = express.Router();
const { dbRun, dbGet } = require('../db');

// GET reply settings
router.get('/', async (req, res) => {
  try {
    let settings = await dbGet('SELECT * FROM reply_settings WHERE id = 1');
    if (!settings) {
      await dbRun(
        'INSERT INTO reply_settings (id, template_text, is_active, trigger_after_post, interval_check_enabled) VALUES (1, ?, 1, 1, 0)',
        ['Halo! Terima kasih sudah menghubungi kami. Pesan Anda sudah kami terima dan akan segera diproses. Mohon ditunggu ya! 🙏']
      );
      settings = await dbGet('SELECT * FROM reply_settings WHERE id = 1');
    }
    res.json({
      success: true,
      data: {
        id: settings.id,
        template_text: settings.template_text,
        is_active: Boolean(settings.is_active),
        trigger_after_post: settings.trigger_after_post !== undefined ? Boolean(settings.trigger_after_post) : true,
        interval_check_enabled: settings.interval_check_enabled !== undefined ? Boolean(settings.interval_check_enabled) : false
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// UPDATE reply settings
router.put('/', async (req, res) => {
  try {
    const { template_text, is_active, trigger_after_post, interval_check_enabled } = req.body;
    const current = await dbGet('SELECT * FROM reply_settings WHERE id = 1');

    const newTemplate = template_text !== undefined ? template_text : (current ? current.template_text : '');
    const newActive = is_active !== undefined ? (is_active ? 1 : 0) : (current ? current.is_active : 1);
    const newTriggerAfterPost = trigger_after_post !== undefined
      ? (trigger_after_post ? 1 : 0)
      : (current && current.trigger_after_post !== undefined ? current.trigger_after_post : 1);
    const newIntervalCheck = interval_check_enabled !== undefined
      ? (interval_check_enabled ? 1 : 0)
      : (current && current.interval_check_enabled !== undefined ? current.interval_check_enabled : 0);

    if (current) {
      await dbRun(
        'UPDATE reply_settings SET template_text = ?, is_active = ?, trigger_after_post = ?, interval_check_enabled = ? WHERE id = 1',
        [newTemplate, newActive, newTriggerAfterPost, newIntervalCheck]
      );
    } else {
      await dbRun(
        'INSERT INTO reply_settings (id, template_text, is_active, trigger_after_post, interval_check_enabled) VALUES (1, ?, ?, ?, ?)',
        [newTemplate, newActive, newTriggerAfterPost, newIntervalCheck]
      );
    }

    const updated = await dbGet('SELECT * FROM reply_settings WHERE id = 1');
    res.json({
      success: true,
      data: {
        id: updated.id,
        template_text: updated.template_text,
        is_active: Boolean(updated.is_active),
        trigger_after_post: Boolean(updated.trigger_after_post),
        interval_check_enabled: Boolean(updated.interval_check_enabled)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// TRIGGER AUTO REPLY CHECK via Playwright
router.post('/trigger-reply', async (req, res) => {
  try {
    const { checkAndReplyMessages } = require('../automation/disabledAdapter');
    const result = await checkAndReplyMessages({
      applyDelay: false,
      headless: true,
      maxThreadsToCheck: 10
    });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// SIMULATE INCOMING MESSAGE & TEST LIMIT RULE F4
router.post('/simulate-reply', async (req, res) => {
  try {
    const { sender_id, sender_name = 'User Uji Coba' } = req.body;
    if (!sender_id) {
      return res.status(400).json({ success: false, error: 'sender_id wajib diisi' });
    }

    const replySettings = await dbGet('SELECT * FROM reply_settings WHERE id = 1');
    if (!replySettings || !replySettings.is_active) {
      return res.status(400).json({ success: false, error: 'Auto Reply sedang nonaktif' });
    }

    // CEK ATURAN F4 (LIMIT 1 BALASAN PER PENGIRIM)
    const existing = await dbGet('SELECT * FROM replied_users WHERE sender_id = ?', [sender_id]);
    if (existing) {
      return res.status(409).json({
        success: false,
        isBlockedByRuleF4: true,
        error: `ATURAN F4 AKTIF: Pengirim '${sender_name}' (${sender_id}) sudah pernah dibalas pada ${existing.replied_at}. Balasan kedua DITOLAK.`,
        data: existing
      });
    }

    // Catat balasan baru
    const insertRes = await dbRun(
      'INSERT INTO replied_users (sender_id, sender_name, replied_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
      [sender_id, sender_name]
    );

    const logMsg = `[Simulasi] Berhasil membalas pesan dari ${sender_name} (${sender_id}): "${replySettings.template_text.slice(0, 40)}..."`;
    await dbRun(
      'INSERT INTO logs (type, status, message) VALUES (?, ?, ?)',
      ['reply', 'sukses', logMsg]
    );

    const created = await dbGet('SELECT * FROM replied_users WHERE id = ?', [insertRes.id]);
    res.status(201).json({
      success: true,
      message: `Pesan dari ${sender_name} berhasil dibalas dengan template!`,
      data: created
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
