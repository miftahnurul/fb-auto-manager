const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Promise-based helper wrappers
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

async function initDatabase() {
  await dbRun(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      scheduled_at TEXT,
      posted_at TEXT,
      source TEXT DEFAULT 'manual',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS content_bank (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      category TEXT DEFAULT 'Umum',
      source TEXT DEFAULT 'manual',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS reply_settings (
      id INTEGER PRIMARY KEY,
      template_text TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      trigger_after_post INTEGER NOT NULL DEFAULT 1,
      interval_check_enabled INTEGER NOT NULL DEFAULT 0
    )
  `);

  try {
    await dbRun('ALTER TABLE reply_settings ADD COLUMN trigger_after_post INTEGER NOT NULL DEFAULT 1');
  } catch {}

  try {
    await dbRun('ALTER TABLE reply_settings ADD COLUMN interval_check_enabled INTEGER NOT NULL DEFAULT 0');
  } catch {}

  try {
    await dbRun('ALTER TABLE posts ADD COLUMN image_path TEXT');
  } catch {}

  try {
    await dbRun('ALTER TABLE posts ADD COLUMN quote_text TEXT');
  } catch {}

  try {
    await dbRun('ALTER TABLE content_bank ADD COLUMN image_path TEXT');
  } catch {}

  await dbRun(`
    CREATE TABLE IF NOT EXISTS replied_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id TEXT NOT NULL UNIQUE,
      sender_name TEXT,
      replied_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      status TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // Ensure default quote card settings exist
  const defaultSettingsList = [
    ['facebook_connected', 'true'],
    ['facebook_name', 'FB Auto Manager'],
    ['default_schedule_time', '08:00'],
    ['min_delay', '30'],
    ['max_delay', '120'],
    ['topic', 'Motivasi, Tips Produktivitas, Self Improvement'],
    ['auto_mode', 'false'],
    ['llm_api_key', ''],
    ['quote_author_name', 'Creator'],
    ['quote_author_handle', '@creator'],
    ['quote_author_avatar', ''],
    ['autopilot_10_posts', 'true'],
    ['daily_10_auto_time', '06:00'],
    ['daily_10_last_run_date', '']
  ];

  for (const [key, val] of defaultSettingsList) {
    const exists = await dbGet('SELECT key FROM settings WHERE key = ?', [key]);
    if (!exists) {
      await dbRun('INSERT INTO settings (key, value) VALUES (?, ?)', [key, val]);
    }
  }

  // Seed default reply_settings if empty
  const existingReplySettings = await dbGet('SELECT id FROM reply_settings WHERE id = 1');
  if (!existingReplySettings) {
    await dbRun(
      'INSERT INTO reply_settings (id, template_text, is_active) VALUES (1, ?, 1)',
      ['Halo! Terima kasih sudah menghubungi kami. Pesan Anda sudah kami terima dan akan segera diproses. Mohon ditunggu ya! 🙏']
    );
  }

  console.log('Database initialized successfully.');
}

module.exports = {
  db,
  dbRun,
  dbGet,
  dbAll,
  initDatabase
};
