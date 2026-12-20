const assert = require('assert');
const http = require('http');

const BASE_URL = 'http://localhost:5000/api';

function request(endpoint, options = {}, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + endpoint);
    const reqOptions = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    const req = http.request(url, reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, data: parsed });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runIntegrationTests() {
  console.log('\n========================================');
  console.log('🌐 RUNNING API INTEGRATION TESTS');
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

  // 1. Health check
  await test('GET /api/health mengembalikan status ok', async () => {
    const res = await request('/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.status, 'ok');
  });

  // 2. Posts CRUD
  let createdPostId = null;
  await test('POST /api/posts membuat post baru', async () => {
    const res = await request('/posts', { method: 'POST' }, {
      content: 'Integration test caption ' + Date.now(),
      status: 'draft',
      source: 'manual',
    });
    assert.strictEqual(res.status, 201);
    assert(res.data.data.id, 'Post harus memiliki ID');
    createdPostId = res.data.data.id;
  });

  await test('GET /api/posts mengembalikan daftar postingan', async () => {
    const res = await request('/posts');
    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.data.data));
    assert(res.data.data.length > 0);
  });

  await test('PUT /api/posts/:id memperbarui konten', async () => {
    assert(createdPostId);
    const updatedContent = 'Updated caption ' + Date.now();
    const res = await request(`/posts/${createdPostId}`, { method: 'PUT' }, {
      content: updatedContent,
      status: 'scheduled',
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.content, updatedContent);
    assert.strictEqual(res.data.data.status, 'scheduled');
  });

  await test('DELETE /api/posts/:id menghapus post', async () => {
    assert(createdPostId);
    const res = await request(`/posts/${createdPostId}`, { method: 'DELETE' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
  });

  // 3. Content Bank CRUD
  let createdBankId = null;
  await test('POST /api/content-bank menambah item ke bank konten', async () => {
    const res = await request('/content-bank', { method: 'POST' }, {
      content: 'Bank test item ' + Date.now(),
      category: 'Tips',
      source: 'manual',
    });
    assert.strictEqual(res.status, 201);
    createdBankId = res.data.data.id;
  });

  await test('GET /api/content-bank mengembalikan daftar bank konten', async () => {
    const res = await request('/content-bank');
    assert.strictEqual(res.status, 200);
    assert(Array.isArray(res.data.data));
  });

  await test('DELETE /api/content-bank/:id menghapus item bank', async () => {
    assert(createdBankId);
    const res = await request(`/content-bank/${createdBankId}`, { method: 'DELETE' });
    assert.strictEqual(res.status, 200);
  });

  // 4. Content AI Generator
  await test('POST /api/content/generate menghasilkan caption terstruktur', async () => {
    const res = await request('/content/generate', { method: 'POST' }, {
      topic: 'Motivasi Sukses Bisnis',
      saveAsDraft: false,
    });
    assert.strictEqual(res.status, 200);
    assert(res.data.data.content, 'Harus menghasilkan teks konten');
    assert(res.data.data.content.length > 20, 'Panjang caption harus memadai');
  });

  // 5. Reply Settings & Rule F4
  await test('GET /api/reply-settings mengembalikan konfigurasi auto reply', async () => {
    const res = await request('/reply-settings');
    assert.strictEqual(res.status, 200);
    assert(typeof res.data.data.is_active === 'boolean');
    assert(typeof res.data.data.template_text === 'string');
  });

  const testSenderId = 'integration_client_' + Date.now();
  await test('POST /api/replied-users mencatat pengirim baru', async () => {
    const res = await request('/replied-users', { method: 'POST' }, {
      sender_id: testSenderId,
      sender_name: 'Klien Integrasi',
    });
    assert.strictEqual(res.status, 201);
  });

  await test('POST /api/replied-users menolak duplikat dengan 409 (Rule F4)', async () => {
    const res = await request('/replied-users', { method: 'POST' }, {
      sender_id: testSenderId,
      sender_name: 'Klien Integrasi Duplikat',
    });
    assert.strictEqual(res.status, 409, 'Harus merespon HTTP 409 Conflict');
    assert.strictEqual(res.data.success, false);
  });

  // 6. Settings & Stats
  await test('GET /api/settings/stats menghitung statistik riil dari database', async () => {
    const res = await request('/settings/stats');
    assert.strictEqual(res.status, 200);
    assert(typeof res.data.data.posts_today === 'number');
    assert(typeof res.data.data.total_posts === 'number');
    assert(typeof res.data.data.success_rate === 'number');
  });

  // 7. Bot & Scheduler Endpoints
  await test('POST /api/bot/start dan /api/bot/stop mengontrol scheduler', async () => {
    const startRes = await request('/bot/start', { method: 'POST' });
    assert.strictEqual(startRes.status, 200);

    const statusRes = await request('/bot/status');
    assert.strictEqual(statusRes.status, 200);
    assert.strictEqual(statusRes.data.data.isRunning, true);

    const stopRes = await request('/bot/stop', { method: 'POST' });
    assert.strictEqual(stopRes.status, 200);
  });

  console.log(`\nIntegration Tests Result: ${passed} passed, ${failed} failed`);
  return { passed, failed };
}

module.exports = { runIntegrationTests };

if (require.main === module) {
  runIntegrationTests().then(({ failed }) => {
    process.exit(failed > 0 ? 1 : 0);
  });
}
