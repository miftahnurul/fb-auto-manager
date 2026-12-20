const { spawn } = require('child_process');
const path = require('path');

console.log('====================================================');
console.log('🚀 Memulai FB Auto Manager (Server + Frontend)...');
console.log('====================================================\n');

const isWin = process.platform === 'win32';
const npxCmd = isWin ? 'npx.cmd' : 'npx';
const nodeCmd = process.execPath;

// 1. Jalankan Server Backend
const server = spawn(nodeCmd, ['server/index.js'], {
  stdio: 'inherit',
  env: { ...process.env, FORCE_COLOR: '1' }
});

// 2. Jalankan Frontend Vite
const vite = spawn(npxCmd, ['vite'], {
  stdio: 'inherit',
  env: { ...process.env, FORCE_COLOR: '1' }
});

let isShuttingDown = false;
function shutdown() {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log('\n🛑 Menghentikan server dan frontend...');
  try {
    if (server && !server.killed) server.kill();
  } catch {}
  try {
    if (vite && !vite.killed) vite.kill();
  } catch {}
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.on('close', (code) => {
  if (!isShuttingDown && code !== 0 && code !== null) {
    console.error(`[Server] Berhenti dengan kode ${code}`);
    shutdown();
  }
});

vite.on('close', (code) => {
  if (!isShuttingDown && code !== 0 && code !== null) {
    console.error(`[Frontend] Berhenti dengan kode ${code}`);
    shutdown();
  }
});
