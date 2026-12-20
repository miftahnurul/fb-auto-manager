const express = require('express');
const router = express.Router();
const { dbRun, dbGet } = require('../db');
const { getNextAvailableScheduleTime } = require('../utils/schedulerHelper');

// Built-in intelligent content templates for contextual generation when offline or no API key
const contentTemplates = {
  motivasi: [
    "\"Gaji numpang lewat buat bayar cicilan dan pinjol itu rasanya capek banget. Nggak apa-apa, pelan-pelan kita lunasi sambil terus belajar cari peluang penghasilan baru dari internet.\"\n\nKuatkan pundakmu hari ini, setiap ikhtiar halal untuk keluarga tidak akan pernah sia-sia. Tetap semangat pejuang nafkah! 💪\n\n#PejuangCicilan #LunasHutang #IkhtiarHalal #Bangkit",
    "\"Di saat hutang menumpuk, rasanya dunia sempit sekali. Tapi selama kita masih mau belajar hal baru, entah itu jualan produk digital atau manfaatin AI, jalan keluar itu selalu ada.\"\n\nBuka pikiranmu untuk peluang baru dari rumah. Selalu ada harapan bagi yang mau belajar! ✨\n\n#HarapanBaru #ProdukDigital #BelajarAI #Tawakal",
    "\"Berjuang melunasi hutang sendirian itu berat dan sepi. Jaga kesehatan mentalmu, kurangi gengsi, mari pelan-pelan bangun aset digital kecil-kecilan dari rumah untuk bantu melunasi.\"\n\nJangan merasa sendiri, banyak dari kita yang sedang berjuang di titik yang sama. Mari saling menguatkan! 🤝\n\n#BangkitFinansial #BebasPinjol #AsetDigital #SalingMenguatkan"
  ],
  produktivitas: [
    "3 Langkah Awal Bangkit dari Jeratan Cicilan Lewat Dunia Digital:\n1. Alokasikan 1 jam malam untuk belajar skill baru (AI & Canva)\n2. Mulai riset produk digital atau program affiliate tanpa modal stok\n3. Catat dan disiplinkan pengeluaran, buang gengsi yang menguras dompet\n\nLangkah mana yang mau kamu mulai malam ini? 💡\n\n#TipsKeuangan #BelajarDigital #AffiliateMarketing #KerjaCerdas",
    "Punya HP jangan cuma buat scroll keluhan pinjol. Manfaatkan 2 jam sehari untuk pelajari kecerdasan buatan (AI) dan riset produk digital. Dari rumah, pintu rezeki baru bisa terbuka lebar! 📱🚀\n\n#SkillDigital #PeluangBisnis #CariUangDariRumah #AIforBusiness"
  ],
  bisnis: [
    "Nggak ada modal buat buka toko fisik? Jangan berkecil hati. Produk digital (e-book, template, worksheet) dan affiliate bisa dimulai tanpa stok barang. Kuncinya: konsisten belajar dan tulus berbagi manfaat. 📈🤝\n\n#ProdukDigital #BisnisAffiliate #TanpaModalBesar #BisnisOnline",
    "Hutang mengajarkan satu hal penting: gengsi itu mahal harganya dan tidak bikin kenyang. Sekarang saatnya merunduk, belajar jualan digital dari rumah, dan fokus sampai semua cicilan beres! 🎯\n\n#BuangGengsi #JualanDigital #AffiliateIndonesia #FokusLunas"
  ],
  umum: [
    "Di atas sajadah malam, air mata memikirkan cicilan tumpah. Di hadapan orang, kita tetap tersenyum ramah. Tetap berprasangka baik pada Allah, ikhtiar belajar skill digital dari rumah ini kelak akan berbuah manis. Aamiin ya Rabb. 🤲✨\n\n#DoaDanIkhtiar #Tawakal #PejuangKeluarga #LunasHutang"
  ]
};

// POST /api/content/generate
router.post('/generate', async (req, res) => {
  try {
    const { topic: reqTopic, tone = 'santai', saveToBank = false, saveAsDraft = true } = req.body;

    // Get current topic & auto_mode from database settings if not provided
    const topicSetting = await dbGet("SELECT value FROM settings WHERE key = 'topic'");
    const autoModeSetting = await dbGet("SELECT value FROM settings WHERE key = 'auto_mode'");
    const topic = reqTopic || (topicSetting ? topicSetting.value : 'Pejuang Hutang & Ikhtiar Digital');
    const autoMode = autoModeSetting ? autoModeSetting.value === 'true' : false;

    // Check for API key if configured
    const apiKeySetting = await dbGet("SELECT value FROM settings WHERE key = 'llm_api_key'");
    const apiKey = (apiKeySetting && apiKeySetting.value) || process.env.LLM_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.GEMINI_API_KEY;

    let generatedText = '';

    if (apiKey && process.env.ANTHROPIC_API_KEY) {
      // If Anthropic Claude API key is provided
      try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: 'claude-3-haiku-20240307',
            max_tokens: 400,
            messages: [
              {
                role: 'user',
                content: `Buatkan 1 konten Facebook motivasi dan empati yang sangat relatable dengan kehidupan sehari-hari bertema: lelahnya terlilit hutang/pinjol & perjuangan melunasi cicilan, serta harapan bangkit mencari penghasilan tambahan dari rumah (jualan produk digital, affiliate, manfaatkan AI). Aturan gaya bahasa: sangat sederhana, sedikit religius, sopan, membumi, tidak menggurui, realistis (bukan toxic positivity). Sertakan ajakan untuk ketik 'BISMILLAH, BANGKIT DAN LUNAS' di akhir. Nada: ${tone}. Topik spesifik: "${topic}". Langsung teks postingan saja tanpa salam pembuka formal.`
              }
            ]
          })
        });
        const data = await response.json();
        if (data.content && data.content[0] && data.content[0].text) {
          generatedText = data.content[0].text.trim();
        }
      } catch (apiErr) {
        console.warn('LLM API call failed, falling back to built-in generator:', apiErr.message);
      }
    }

    // Fallback generator if no API key or API call failed
    if (!generatedText) {
      const lower = topic.toLowerCase();
      let pool = contentTemplates.umum;
      if (lower.includes('motivasi') || lower.includes('semangat')) {
        pool = contentTemplates.motivasi;
      } else if (lower.includes('produktivitas') || lower.includes('tips') || lower.includes('waktu')) {
        pool = contentTemplates.produktivitas;
      } else if (lower.includes('bisnis') || lower.includes('usaha') || lower.includes('jual')) {
        pool = contentTemplates.bisnis;
      }

      const randomTemplate = pool[Math.floor(Math.random() * pool.length)];
      // Add slight dynamic timestamp/variation
      generatedText = randomTemplate;
    }

    let createdPost = null;
    let createdBankItem = null;

    // If auto_mode is enabled or saveAsDraft is requested, save directly into posts table
    if (saveAsDraft || autoMode) {
      const status = autoMode ? 'scheduled' : 'draft';
      let scheduled_at = null;
      let scheduleInfo = null;

      if (autoMode) {
        scheduleInfo = await getNextAvailableScheduleTime();
        scheduled_at = scheduleInfo.formatted;
      }

      const postResult = await dbRun(
        'INSERT INTO posts (content, status, scheduled_at, source) VALUES (?, ?, ?, ?)',
        [generatedText, status, scheduled_at, 'ai']
      );
      createdPost = await dbGet('SELECT * FROM posts WHERE id = ?', [postResult.id]);

      // Log activity
      const logDetail = autoMode
        ? `Generate konten AI (Terjadwal: ${scheduled_at}, jeda +${scheduleInfo.gapMinutes}m)`
        : `Generate konten AI baru: "${generatedText.slice(0, 35)}..." (draft)`;

      await dbRun(
        'INSERT INTO logs (type, status, message) VALUES (?, ?, ?)',
        ['post', 'sukses', logDetail]
      );
    }

    // If requested to save to content bank
    if (saveToBank) {
      const category = topic.split(',')[0].trim() || 'Umum';
      const bankResult = await dbRun(
        'INSERT INTO content_bank (content, category, source) VALUES (?, ?, ?)',
        [generatedText, category, 'ai']
      );
      createdBankItem = await dbGet('SELECT * FROM content_bank WHERE id = ?', [bankResult.id]);
    }

    res.json({
      success: true,
      data: {
        content: generatedText,
        topic,
        post: createdPost,
        bankItem: createdBankItem
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/content/daily-10-slots - Daftar 10 slot jadwal harian
router.get('/daily-10-slots', (req, res) => {
  try {
    const { getDaily10ScheduleTimes } = require('../utils/schedulerHelper');
    const { tomorrow } = req.query;
    const slots = getDaily10ScheduleTimes(tomorrow === 'true');
    res.json({ success: true, data: slots });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/content/generate-quote-card - Generate 1 gambar quote card (format PNG HD)
router.post('/generate-quote-card', async (req, res) => {
  try {
    const { renderQuoteCardImage } = require('../utils/quoteCardGenerator');
    const { getNextAvailableScheduleTime, buildTailoredCaption } = require('../utils/schedulerHelper');
    const {
      quote,
      name,
      handle,
      avatarDataUrl,
      caption: reqCaption,
      saveAsPost = false,
      status = 'draft',
      scheduled_at = null,
    } = req.body;

    if (!quote || !quote.trim()) {
      return res.status(400).json({ success: false, error: 'Teks kutipan (quote) tidak boleh kosong' });
    }

    // Render gambar quote card menjadi file PNG
    const renderResult = await renderQuoteCardImage({
      quote: quote.trim(),
      name: name || undefined,
      handle: handle || undefined,
      avatarDataUrl: avatarDataUrl || undefined,
    });

    const finalMediaPath = renderResult.relativePath;
    const defaultCaption = reqCaption || buildTailoredCaption(quote.trim());

    let createdPost = null;
    if (saveAsPost) {
      let finalSchedule = scheduled_at;
      if (status === 'scheduled' && !finalSchedule) {
        const nextSchedule = await getNextAvailableScheduleTime();
        finalSchedule = nextSchedule.formatted;
      }

      const insertRes = await dbRun(
        'INSERT INTO posts (content, status, scheduled_at, source, image_path, quote_text) VALUES (?, ?, ?, ?, ?, ?)',
        [defaultCaption, status, finalSchedule || null, 'ai_quote_card', finalMediaPath, quote.trim()]
      );

      createdPost = await dbGet('SELECT * FROM posts WHERE id = ?', [insertRes.id]);

      await dbRun(
        'INSERT INTO logs (type, status, message) VALUES (?, ?, ?)',
        ['post', 'sukses', `Membuat konten quote card baru: "${quote.slice(0, 30)}..." (${status})`]
      );
    }

    res.json({
      success: true,
      data: {
        quote: quote.trim(),
        caption: defaultCaption,
        image_path: finalMediaPath,
        filename: renderResult.filename,
        post: createdPost,
      },
    });
  } catch (err) {
    console.error('Error generating quote card:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/content/generate-daily-10 - Otomatis buat 10 Quote Cards & jadwalkan sepanjang hari
router.post('/generate-daily-10', async (req, res) => {
  try {
    const { executeDaily10Generation } = require('../utils/schedulerHelper');
    const {
      forceTomorrow = false,
      customQuotes = null,
      status = 'scheduled',
    } = req.body;

    console.log(`[Content Route] Memulai pembuatan 10 quote card foto harian (status: ${status})...`);
    const createdPosts = await executeDaily10Generation({ forceTomorrow, customQuotes, status });

    res.json({
      success: true,
      count: createdPosts.length,
      data: createdPosts,
      message: `Berhasil membuat ${createdPosts.length} konten quote card foto bergambar dan menjadwalkannya sepanjang hari!`,
    });
  } catch (err) {
    console.error('Error generating 10 daily posts:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/content/save-card-canvas - Menyimpan gambar quote card yang dirender dari canvas frontend
router.post('/save-card-canvas', async (req, res) => {
  try {
    const { saveBase64Image } = require('../utils/quoteCardGenerator');
    const { dataUrl, quote, caption, scheduled_at, status = 'draft' } = req.body;

    if (!dataUrl) {
      return res.status(400).json({ success: false, error: 'Data URL gambar diperlukan' });
    }

    const { relativePath } = saveBase64Image(dataUrl, 'quote');
    const defaultCaption = caption || `${quote}\n\nBagaimana pendapat Anda? Berikan komentar di bawah! 👇\n\n#Quotes #Inspirasi`;

    const insertRes = await dbRun(
      'INSERT INTO posts (content, status, scheduled_at, source, image_path, quote_text) VALUES (?, ?, ?, ?, ?, ?)',
      [defaultCaption, status, scheduled_at || null, 'canvas_card', relativePath, quote || '']
    );

    const post = await dbGet('SELECT * FROM posts WHERE id = ?', [insertRes.id]);
    res.json({
      success: true,
      data: post,
      message: 'Quote card berhasil disimpan ke daftar konten!',
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;

