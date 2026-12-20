const { dbRun, dbGet, dbAll } = require('./db');
const { postToFacebook } = require('./automation/disabledAdapter');
const { checkAndReplyMessages } = require('./automation/disabledAdapter');
const { hasValidSession } = require('./automation/disabledAdapter');

// Scheduler internal state
const schedulerState = {
  isRunning: false,
  startedAt: null,
  lastPostCheck: null,
  lastReplyCheck: null,
  lastDaily10Check: null,
  activeJobs: [],
  isProcessingPost: false,
  isProcessingReply: false,
  isProcessingDaily10: false,
};

// Timer handles
let postIntervalTimer = null;
let replyIntervalTimer = null;

/**
 * Task 1: Memeriksa dan memposting konten yang sudah jatuh tempo (setiap 60 detik)
 */
async function runPostCheck() {
  if (!schedulerState.isRunning || schedulerState.isProcessingPost) return;

  schedulerState.lastPostCheck = new Date().toISOString();
  schedulerState.isProcessingPost = true;

  try {
    // Cari postingan dengan status 'scheduled' yang jadwalnya sudah tiba atau lewat
    const duePost = await dbGet(`
      SELECT * FROM posts 
      WHERE status = 'scheduled' 
      AND (
        scheduled_at IS NULL 
        OR datetime(scheduled_at) <= datetime('now', 'localtime')
        OR datetime(scheduled_at) <= datetime('now')
      )
      ORDER BY id ASC 
      LIMIT 1
    `);

    if (duePost) {
      console.log(`[Scheduler] Ditemukan post jatuh tempo #${duePost.id}: "${duePost.content.slice(0, 30)}..."`);
      const { postToFacebook: freshPostToFacebook } = require('./automation/disabledAdapter');
      const postResult = await freshPostToFacebook({
        postId: duePost.id,
        content: duePost.content,
        imagePath: duePost.image_path,
        applyDelay: true,
        headless: true,
      });

      // Jika posting berhasil, cek apakah fitur auto reply setelah posting diaktifkan
      if (postResult && postResult.success) {
        try {
          const replySettings = await dbGet('SELECT is_active, trigger_after_post FROM reply_settings WHERE id = 1');
          if (replySettings && replySettings.is_active && replySettings.trigger_after_post && hasValidSession()) {
            console.log('[Scheduler] Postingan berhasil terbit! Menjalankan auto reply terpadu setelah posting...');
            await dbRun(
              'INSERT INTO logs (type, status, message) VALUES (?, ?, ?)',
              ['reply', 'sukses', 'Menjalankan auto reply otomatis setelah postingan berhasil diunggah']
            );
            // Beri jeda alami 5 detik sebelum memindai pesan
            setTimeout(async () => {
              try {
                await checkAndReplyMessages({
                  applyDelay: true,
                  headless: true,
                  maxThreadsToCheck: 5,
                });
              } catch (replyErr) {
                console.error('[Scheduler Auto Reply After Post Error]:', replyErr.message);
              }
            }, 5000);
          }
        } catch (postReplyErr) {
          console.error('[Scheduler Check Reply Trigger Error]:', postReplyErr.message);
        }
      }
    }
  } catch (err) {
    console.error('[Scheduler Post Check Error]:', err.message);
  } finally {
    schedulerState.isProcessingPost = false;
  }
}

/**
 * Task 2: Memindai dan membalas pesan masuk dengan Aturan F4 (setiap 5 menit / 300 detik jika diaktifkan)
 */
async function runReplyCheck() {
  if (!schedulerState.isRunning || schedulerState.isProcessingReply) return;

  schedulerState.lastReplyCheck = new Date().toISOString();
  schedulerState.isProcessingReply = true;

  try {
    const replySettings = await dbGet('SELECT is_active, interval_check_enabled FROM reply_settings WHERE id = 1');
    // Hanya berjalan jika Auto Reply aktif dan Pemeriksaan Rutin 5 Menit diaktifkan oleh pengguna
    if (replySettings && replySettings.is_active && replySettings.interval_check_enabled && hasValidSession()) {
      console.log('[Scheduler] Menjalankan pemindaian pesan masuk rutin (interval 5 menit)...');
      await checkAndReplyMessages({
        applyDelay: true,
        headless: true,
        maxThreadsToCheck: 5,
      });
    }
  } catch (err) {
    console.error('[Scheduler Reply Check Error]:', err.message);
  } finally {
    schedulerState.isProcessingReply = false;
  }
}

/**
 * Task 3: Pengecekan Auto Pilot 10 Konten Pagi
 * Memeriksa apakah fitur autopilot_10_posts aktif dan jam saat ini sudah mencapai waktu pembuatan (default 06:00 WIB)
 */
async function runDaily10AutopilotCheck() {
  if (!schedulerState.isRunning || schedulerState.isProcessingDaily10) return;

  schedulerState.lastDaily10Check = new Date().toISOString();

  try {
    const autopilotSetting = await dbGet("SELECT value FROM settings WHERE key = 'autopilot_10_posts'");
    const isAutopilot = autopilotSetting && autopilotSetting.value === 'true';
    if (!isAutopilot) return;

    const timeSetting = await dbGet("SELECT value FROM settings WHERE key = 'daily_10_auto_time'");
    const targetHourMin = timeSetting ? timeSetting.value : '06:00';

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const currentHourMin = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

    // Cek apakah jam sekarang sudah mencapai atau melewati targetHourMin
    if (currentHourMin < targetHourMin) {
      return;
    }

    // Cek apakah hari ini sudah pernah dieksekusi
    const lastRunSetting = await dbGet("SELECT value FROM settings WHERE key = 'daily_10_last_run_date'");
    if (lastRunSetting && lastRunSetting.value === todayStr) {
      return;
    }

    // Cek apakah postingan harian untuk hari ini sudah ada minimal 10
    const existingCount = await dbGet(`
      SELECT COUNT(*) as cnt FROM posts 
      WHERE source = 'auto_10_daily' 
      AND date(scheduled_at) = ?
    `, [todayStr]);

    if (existingCount && existingCount.cnt >= 10) {
      // Tandai sudah selesai hari ini agar tidak berulang
      await dbRun("INSERT OR REPLACE INTO settings (key, value) VALUES ('daily_10_last_run_date', ?)", [todayStr]);
      return;
    }

    schedulerState.isProcessingDaily10 = true;
    console.log(`[Scheduler] 🚀 Menjalankan Auto Pilot 10 Konten Pagi untuk tanggal ${todayStr} (Waktu target: ${targetHourMin} WIB)...`);

    const { executeDaily10Generation } = require('./utils/schedulerHelper');
    const createdPosts = await executeDaily10Generation({ forceTomorrow: false, status: 'scheduled' });

    // Tandai tanggal selesai hari ini
    await dbRun("INSERT OR REPLACE INTO settings (key, value) VALUES ('daily_10_last_run_date', ?)", [todayStr]);

    const logMsg = `[Auto Pilot] Berhasil membuat otomatis ${createdPosts.length} Quote Card harian untuk hari ini (${todayStr}) pada jam ${currentHourMin} WIB`;
    await dbRun('INSERT INTO logs (type, status, message) VALUES (?, ?, ?)', ['post', 'sukses', logMsg]);
    console.log(`[Scheduler] ✅ ${logMsg}`);
  } catch (err) {
    console.error('[Scheduler Daily 10 Autopilot Error]:', err.message);
  } finally {
    schedulerState.isProcessingDaily10 = false;
  }
}

/**
 * Memulai scheduler dan mengaktifkan bot
 */
async function startScheduler() {
  if (schedulerState.isRunning) {
    return { success: true, message: 'Scheduler sudah aktif', state: getSchedulerStatus() };
  }

  schedulerState.isRunning = true;
  schedulerState.startedAt = new Date().toISOString();

  const rs = await dbGet('SELECT is_active, trigger_after_post, interval_check_enabled FROM reply_settings WHERE id = 1');
  const apSetting = await dbGet("SELECT value FROM settings WHERE key = 'autopilot_10_posts'");
  const apTime = await dbGet("SELECT value FROM settings WHERE key = 'daily_10_auto_time'");
  const isAutopilot = apSetting && apSetting.value === 'true';

  const jobs = ['auto_post_checker (1m)'];
  if (isAutopilot) {
    jobs.push(`autopilot_10_pagi (${apTime ? apTime.value : '06:00'} WIB)`);
  }
  if (rs && rs.is_active) {
    if (rs.trigger_after_post && rs.interval_check_enabled) {
      jobs.push('auto_reply (setelah post & tiap 5m)');
    } else if (rs.trigger_after_post) {
      jobs.push('auto_reply (setelah post)');
    } else if (rs.interval_check_enabled) {
      jobs.push('auto_reply (tiap 5m)');
    }
  }
  schedulerState.activeJobs = jobs;

  // Interval 1: Cek post setiap 60 detik (1 menit) dan autopilot 10 konten harian
  postIntervalTimer = setInterval(async () => {
    await runPostCheck();
    await runDaily10AutopilotCheck();
  }, 60 * 1000);

  // Interval 2: Cek auto reply setiap 5 menit (300 detik) - akan memeriksa interval_check_enabled
  replyIntervalTimer = setInterval(runReplyCheck, 5 * 60 * 1000);

  // Catat ke log aktivitas
  await dbRun(
    'INSERT INTO logs (type, status, message) VALUES (?, ?, ?)',
    ['post', 'sukses', 'Scheduler otomasi Facebook berhasil dijalankan']
  );

  console.log('[Scheduler] Scheduler aktif. Menjalankan sistem otomasi posting, autopilot harian, dan auto reply.');

  // Jalankan cek post perdana beberapa detik setelah bot diaktifkan
  setTimeout(runPostCheck, 2000);

  // Jalankan pengecekan autopilot 10 harian beberapa detik setelah bot aktif
  setTimeout(runDaily10AutopilotCheck, 4000);

  // Jalankan cek pesan awal HANYA jika pengecekan rutin 5 menit diaktifkan
  setTimeout(async () => {
    try {
      const rs = await dbGet('SELECT is_active, interval_check_enabled FROM reply_settings WHERE id = 1');
      if (rs && rs.is_active && rs.interval_check_enabled) {
        runReplyCheck();
      }
    } catch {}
  }, 6000);

  return { success: true, message: 'Scheduler berhasil dijalankan', state: getSchedulerStatus() };
}

/**
 * Menghentikan scheduler dan mematikan bot
 */
async function stopScheduler() {
  if (!schedulerState.isRunning) {
    return { success: true, message: 'Scheduler sudah dalam keadaan berhenti', state: getSchedulerStatus() };
  }

  schedulerState.isRunning = false;
  schedulerState.activeJobs = [];

  if (postIntervalTimer) {
    clearInterval(postIntervalTimer);
    postIntervalTimer = null;
  }

  if (replyIntervalTimer) {
    clearInterval(replyIntervalTimer);
    replyIntervalTimer = null;
  }

  // Catat ke log aktivitas
  await dbRun(
    'INSERT INTO logs (type, status, message) VALUES (?, ?, ?)',
    ['post', 'sukses', 'Scheduler otomasi Facebook dihentikan oleh pengguna']
  );

  console.log('[Scheduler] Scheduler dihentikan.');
  return { success: true, message: 'Scheduler berhasil dihentikan', state: getSchedulerStatus() };
}

/**
 * Mendapatkan telemetry dan status terkini dari scheduler
 */
function getSchedulerStatus() {
  return {
    isRunning: schedulerState.isRunning,
    startedAt: schedulerState.startedAt,
    lastPostCheck: schedulerState.lastPostCheck,
    lastReplyCheck: schedulerState.lastReplyCheck,
    lastDaily10Check: schedulerState.lastDaily10Check,
    isProcessingPost: schedulerState.isProcessingPost,
    isProcessingReply: schedulerState.isProcessingReply,
    isProcessingDaily10: schedulerState.isProcessingDaily10,
    activeJobs: schedulerState.activeJobs,
  };
}

module.exports = {
  startScheduler,
  stopScheduler,
  getSchedulerStatus,
  runPostCheck,
  runReplyCheck,
  runDaily10AutopilotCheck,
};
