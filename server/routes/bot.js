const express = require('express');
const router = express.Router();
const { startScheduler, stopScheduler, getSchedulerStatus } = require('../scheduler');

const { dbGet } = require('../db');

// GET bot & scheduler status
router.get('/status', async (req, res) => {
  try {
    const status = getSchedulerStatus();
    const replySettings = await dbGet('SELECT is_active, trigger_after_post, interval_check_enabled FROM reply_settings WHERE id = 1');
    res.json({
      success: true,
      data: {
        ...status,
        replySettings: replySettings ? {
          is_active: Boolean(replySettings.is_active),
          trigger_after_post: Boolean(replySettings.trigger_after_post),
          interval_check_enabled: Boolean(replySettings.interval_check_enabled)
        } : null
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// START bot & scheduler
router.post('/start', async (req, res) => {
  try {
    const result = await startScheduler();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// STOP bot & scheduler
router.post('/stop', async (req, res) => {
  try {
    const result = await stopScheduler();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = {
  router,
  getBotState: getSchedulerStatus
};
