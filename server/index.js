require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDatabase } = require('./db');

const postsRouter = require('./routes/posts');
const contentBankRouter = require('./routes/contentBank');
const replySettingsRouter = require('./routes/replySettings');
const repliedUsersRouter = require('./routes/repliedUsers');
const logsRouter = require('./routes/logs');
const settingsRouter = require('./routes/settings');
const contentRouter = require('./routes/content');
const { router: botRouter } = require('./routes/bot');

const app = express();
const PORT = process.env.PORT || 5000;

const path = require('path');

// Middleware
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ limit: '25mb', extended: true }));

// Static files for uploads (Quotes & Avatars)
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'FB Auto Manager API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/posts', postsRouter);
app.use('/api/content-bank', contentBankRouter);
app.use('/api/reply-settings', replySettingsRouter);
app.use('/api/replied-users', repliedUsersRouter);
app.use('/api/logs', logsRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/content', contentRouter);
app.use('/api/bot', botRouter);

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint tidak ditemukan' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: err.message || 'Terjadi kesalahan internal server' });
});

// Initialize database and start server
async function startServer() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`=========================================`);
      console.log(`🚀 FB Auto Manager Backend running!`);
      console.log(`📡 URL: http://localhost:${PORT}`);
      console.log(`🩺 Health: http://localhost:${PORT}/api/health`);
      console.log(`=========================================`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
