const http = require('http');
const { spawn } = require('child_process');
const path = require('path');
const { runUnitTests } = require('./unit.test');
const { runIntegrationTests } = require('./integration.test');

function checkServerRunning() {
  return new Promise((resolve) => {
    const req = http.get('http://localhost:5000/api/health', (res) => {
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  console.log('======================================================');
  console.log('🚀 FB AUTO MANAGER - TAHAP 6: AUTOMATED TEST SUITE');
  console.log('======================================================');
  const startTime = Date.now();

  let serverProcess = null;
  let totalPassed = 0;
  let totalFailed = 0;

  try {
    // 1. Unit Tests (Tidak memerlukan server aktif)
    const unitResult = await runUnitTests();
    totalPassed += unitResult.passed;
    totalFailed += unitResult.failed;

    // 2. Integration Tests: Periksa dan hidupkan server otomatis jika belum aktif
    const isRunning = await checkServerRunning();
    if (!isRunning) {
      console.log('\n[Test Runner] Server belum aktif di port 5000. Memulai server otomatis...');
      serverProcess = spawn('node', [path.resolve(__dirname, '../server/index.js')], {
        stdio: 'ignore',
        detached: false,
      });

      // Tunggu hingga server siap
      let serverReady = false;
      for (let i = 0; i < 20; i++) {
        await sleep(500);
        if (await checkServerRunning()) {
          serverReady = true;
          break;
        }
      }
      if (!serverReady) {
        throw new Error('Gagal menyalakan server lokal untuk pengujian integrasi.');
      }
      console.log('[Test Runner] Server backend siap untuk integrasi.');
    }

    const intResult = await runIntegrationTests();
    totalPassed += intResult.passed;
    totalFailed += intResult.failed;

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('\n======================================================');
    console.log('📊 RINGKASAN HASIL PENGUJIAN AKHIR');
    console.log('======================================================');
    console.log(`⏱️  Waktu Eksekusi : ${duration} detik`);
    console.log(`✅ Total Lolos     : ${totalPassed}`);
    console.log(`❌ Total Gagal     : ${totalFailed}`);
    console.log('======================================================');

    if (totalFailed === 0) {
      console.log('🎉 SEMUA PENGUJIAN LOLOS DENGAN SUKSES! (100% PASS)');
      cleanup();
      process.exit(0);
    } else {
      console.error(`⚠️ Ditemukan ${totalFailed} pengujian yang gagal.`);
      cleanup();
      process.exit(1);
    }
  } catch (err) {
    console.error('Fatal error during test run:', err);
    cleanup();
    process.exit(1);
  }

  function cleanup() {
    if (serverProcess) {
      try {
        serverProcess.kill();
      } catch {}
    }
  }
}

main();
