const assert = require('assert');
const { dbRun, dbGet, dbAll, initDatabase } = require('../server/db');
const { getSchedulerStatus, startScheduler, stopScheduler } = require('../server/scheduler');

async function runUnitTests() {
  console.log('\n========================================');
  console.log('🧪 RUNNING UNIT TESTS');
  console.log('========================================');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✓ ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✕ ${name}:`, err.message);
      failed++;
    }
  }

  await initDatabase();

  // Test 1: Rule F4 - Limit 1 balasan per pengirim di database
  await test('Rule F4: Simpan pengirim baru dan tolak duplikat sender_id yang sama', async () => {
    const testSenderId = 'unit_test_user_' + Date.now();
    
    // Pertama kali: harus berhasil
    const insertRes = await dbRun(
      'INSERT INTO replied_users (sender_id, sender_name, replied_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
      [testSenderId, 'Unit Tester']
    );
    assert(insertRes.id, 'Harus mengembalikan insert ID');

    // Cek keberadaan
    const row = await dbGet('SELECT * FROM replied_users WHERE sender_id = ?', [testSenderId]);
    assert.strictEqual(row.sender_id, testSenderId, 'sender_id harus cocok');

    // Kedua kali: harus gagal / ditolak (UNIQUE constraint)
    let rejected = false;
    try {
      await dbRun(
        'INSERT INTO replied_users (sender_id, sender_name, replied_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
        [testSenderId, 'Unit Tester Duplikat']
      );
    } catch (e) {
      rejected = true;
    }
    assert(rejected, 'Harus melempar error constraint unik jika sender_id sudah ada');

    // Cleanup
    await dbRun('DELETE FROM replied_users WHERE sender_id = ?', [testSenderId]);
  });

  // Test 3: Post status lifecycle transitions
  await test('Siklus status postingan: draft -> scheduled -> posted', async () => {
    const testContent = 'Test content lifecycle ' + Date.now();
    
    // Create draft
    const createRes = await dbRun(
      'INSERT INTO posts (content, status, source) VALUES (?, "draft", "manual")',
      [testContent]
    );
    const postId = createRes.id;

    // Check draft
    let post = await dbGet('SELECT * FROM posts WHERE id = ?', [postId]);
    assert.strictEqual(post.status, 'draft', 'Status awal harus draft');

    // Transition to scheduled
    const scheduleTime = new Date(Date.now() + 3600000).toISOString();
    await dbRun('UPDATE posts SET status = "scheduled", scheduled_at = ? WHERE id = ?', [scheduleTime, postId]);
    post = await dbGet('SELECT * FROM posts WHERE id = ?', [postId]);
    assert.strictEqual(post.status, 'scheduled', 'Status harus menjadi scheduled');
    assert.strictEqual(post.scheduled_at, scheduleTime, 'Waktu jadwal harus tersimpan');

    // Transition to posted
    const postedTime = new Date().toISOString();
    await dbRun('UPDATE posts SET status = "posted", posted_at = ? WHERE id = ?', [postedTime, postId]);
    post = await dbGet('SELECT * FROM posts WHERE id = ?', [postId]);
    assert.strictEqual(post.status, 'posted', 'Status harus menjadi posted');
    assert.strictEqual(post.posted_at, postedTime, 'Waktu posting harus tersimpan');

    // Cleanup
    await dbRun('DELETE FROM posts WHERE id = ?', [postId]);
  });

  // Test 4: Scheduler state machine
  await test('Mesin scheduler dapat dimulai, memeriksa state, dan dihentikan', async () => {
    const initialStatus = getSchedulerStatus();
    assert.strictEqual(typeof initialStatus.isRunning, 'boolean');

    // Start
    const startRes = await startScheduler();
    assert.strictEqual(startRes.success, true);
    assert.strictEqual(getSchedulerStatus().isRunning, true);

    // Stop
    const stopRes = await stopScheduler();
    assert.strictEqual(stopRes.success, true);
    assert.strictEqual(getSchedulerStatus().isRunning, false);
  });

  console.log(`\nUnit Tests Result: ${passed} passed, ${failed} failed`);
  return { passed, failed };
}

module.exports = { runUnitTests };

if (require.main === module) {
  runUnitTests().then(({ failed }) => {
    process.exit(failed > 0 ? 1 : 0);
  });
}
