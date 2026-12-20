const path = require('path');
const fs = require('fs');
const { dbGet } = require('../db');

const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
const QUOTES_DIR = path.join(UPLOADS_DIR, 'quotes');
const AVATARS_DIR = path.join(UPLOADS_DIR, 'avatars');

// Pastikan direktori tersedia
[UPLOADS_DIR, QUOTES_DIR, AVATARS_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

/**
 * Membuat data URL untuk avatar default (initials) jika belum ada foto profil
 */
function getDefaultAvatarDataUrl(name = 'Creator') {
  const initial = (name.trim()[0] || 'B').toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#3b82f6" />
          <stop offset="100%" stop-color="#1d4ed8" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="60" fill="url(#grad)" />
      <text x="50%" y="54%" font-family="Segoe UI, Roboto, sans-serif" font-weight="700" font-size="52" fill="#ffffff" dominant-baseline="middle" text-anchor="middle">${initial}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

/**
 * Menghasilkan template HTML persis dengan format Twitter/Quote Card
 */
function buildQuoteCardHtml({ quote, name, handle, avatarSrc }) {
  // Hitung ukuran font adaptif berdasarkan panjang kutipan
  const len = quote.length;
  let fontSize = 48;
  let lineHeight = 1.38;
  if (len < 70) {
    fontSize = 54;
    lineHeight = 1.36;
  } else if (len > 150) {
    fontSize = 40;
    lineHeight = 1.42;
  } else if (len > 110) {
    fontSize = 44;
    lineHeight = 1.4;
  }

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      width: 1080px;
      height: 1080px;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    #card {
      width: 1080px;
      height: 1080px;
      background: #ffffff;
      padding: 100px 90px;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      position: relative;
    }
    .header {
      display: flex;
      align-items: center;
      gap: 26px;
      margin-bottom: 56px;
    }
    .avatar {
      width: 110px;
      height: 110px;
      border-radius: 50%;
      object-fit: cover;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      border: 1px solid rgba(0,0,0,0.06);
    }
    .author-info {
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .name {
      font-size: 38px;
      font-weight: 700;
      color: #0f1419;
      line-height: 1.2;
      letter-spacing: -0.01em;
    }
    .handle {
      font-size: 30px;
      font-weight: 400;
      color: #536471;
      margin-top: 5px;
      line-height: 1.2;
    }
    .quote-body {
      font-size: ${fontSize}px;
      font-weight: 700;
      color: #0f1419;
      line-height: ${lineHeight};
      letter-spacing: -0.018em;
      white-space: pre-wrap;
      word-break: break-word;
    }
  </style>
</head>
<body>
  <div id="card">
    <div class="header">
      <img class="avatar" src="${avatarSrc}" alt="Avatar" />
      <div class="author-info">
        <div class="name">${name}</div>
        <div class="handle">${handle}</div>
      </div>
    </div>
    <div class="quote-body">${quote}</div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Creates a quote-card SVG without browser automation.
 * The public portfolio edition intentionally avoids Playwright/session code.
 */
async function renderQuoteCardImage({ quote, name, handle, customFileName = null }) {
  if (!name || !handle) {
    const nameSetting = await dbGet("SELECT value FROM settings WHERE key = 'quote_author_name'");
    const handleSetting = await dbGet("SELECT value FROM settings WHERE key = 'quote_author_handle'");
    name = name || (nameSetting ? nameSetting.value : 'Creator');
    handle = handle || (handleSetting ? handleSetting.value : '@creator');
  }

  const escapeXml = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
  const words = String(quote || '').trim().split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > 34 && line) {
      lines.push(line);
      line = word;
    } else {
      line = (line + ' ' + word).trim();
    }
  }
  if (line) lines.push(line);
  const tspans = lines.slice(0, 8).map((text, index) =>
    `<tspan x="540" dy="${index === 0 ? 0 : 58}">${escapeXml(text)}</tspan>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><rect width="1080" height="1080" fill="#111827"/><text x="540" y="390" text-anchor="middle" font-family="Arial, sans-serif" font-size="44" font-weight="700" fill="#ffffff">${tspans}</text><text x="540" y="900" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#ffffff">${escapeXml(name)}</text><text x="540" y="950" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" fill="#9ca3af">${escapeXml(handle)}</text></svg>`;
  const filename = customFileName || `quote_${Date.now()}_${Math.floor(Math.random() * 1000)}.svg`;
  const absolutePath = path.join(QUOTES_DIR, filename);
  fs.writeFileSync(absolutePath, svg, 'utf8');
  return { success: true, filename, absolutePath, relativePath: `/uploads/quotes/${filename}` };
}

/**
 * Menyimpan base64 PNG yang dihasilkan dari Canvas frontend ke disk
 */
function saveBase64Image(dataUrl, prefix = 'quote') {
  const matches = dataUrl.match(/^data:image\/([A-Za-z-+\/]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error('Format data URL gambar base64 tidak valid');
  }

  const ext = matches[1] === 'jpeg' ? 'jpg' : 'png';
  const buffer = Buffer.from(matches[2], 'base64');
  const filename = `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`;
  const targetDir = prefix === 'avatar' ? AVATARS_DIR : QUOTES_DIR;
  const absolutePath = path.join(targetDir, filename);
  const relativePath = `/uploads/${prefix === 'avatar' ? 'avatars' : 'quotes'}/${filename}`;

  fs.writeFileSync(absolutePath, buffer);
  return { filename, absolutePath, relativePath };
}

module.exports = {
  renderQuoteCardImage,
  saveBase64Image,
  getDefaultAvatarDataUrl,
  QUOTES_DIR,
  AVATARS_DIR,
};
