const { dbGet, dbRun } = require('../db');

/**
 * Menghitung waktu jadwal posting berikutnya dengan selisih 10-15 menit agar tidak bertabrakan.
 * Memperhitungkan:
 * 1. Jadwal default posting (settings.default_schedule_time, default '08:00')
 * 2. Jadwal postingan terjadwal terakhir yang ada di database (status = 'scheduled')
 * 3. Selisih acak antara 10 - 15 menit dari jadwal terakhir
 */
async function getNextAvailableScheduleTime() {
  // 1. Ambil opsi default_schedule_enabled dan default_schedule_time dari database
  const enabledRow = await dbGet("SELECT value FROM settings WHERE key = 'default_schedule_enabled'");
  const isDefaultEnabled = enabledRow ? enabledRow.value === 'true' : true;

  const defaultTimeRow = await dbGet("SELECT value FROM settings WHERE key = 'default_schedule_time'");
  const defaultTimeStr = defaultTimeRow ? defaultTimeRow.value : '08:00';
  const [defHour, defMinute] = defaultTimeStr.split(':').map(Number);

  // 2. Cari postingan terjadwal paling akhir di database
  const lastScheduledPost = await dbGet(`
    SELECT scheduled_at FROM posts 
    WHERE status = 'scheduled' AND scheduled_at IS NOT NULL 
    ORDER BY datetime(scheduled_at) DESC LIMIT 1
  `);

  const now = new Date();
  // Selisih acak antara 10 hingga 15 menit
  const gapMinutes = Math.floor(Math.random() * (15 - 10 + 1)) + 10;

  let targetDate;

  if (lastScheduledPost && lastScheduledPost.scheduled_at) {
    const lastDate = new Date(lastScheduledPost.scheduled_at);
    // Jika post terjadwal terakhir masih di masa depan
    if (lastDate.getTime() > now.getTime()) {
      // Tambahkan selisih 10-15 menit dari jadwal post terakhir tersebut
      targetDate = new Date(lastDate.getTime() + gapMinutes * 60 * 1000);
    } else {
      // Jika jadwal terakhir sudah lewat, jadwalkan 10-15 menit dari sekarang
      targetDate = new Date(now.getTime() + gapMinutes * 60 * 1000);
    }
  } else {
    // Belum ada post terjadwal di antrean
    if (isDefaultEnabled) {
      // Gunakan jadwal default harian
      const candidateToday = new Date();
      candidateToday.setHours(defHour, defMinute, 0, 0);

      // Jika jam default hari ini sudah terlewat
      if (candidateToday.getTime() <= now.getTime()) {
        targetDate = new Date(now.getTime() + gapMinutes * 60 * 1000);
      } else {
        targetDate = candidateToday;
      }
    } else {
      // Jika jadwal default dinonaktifkan: mulai dari waktu sekarang + jeda 10-15 menit
      targetDate = new Date(now.getTime() + gapMinutes * 60 * 1000);
    }
  }

  const pad = (n) => String(n).padStart(2, '0');
  const year = targetDate.getFullYear();
  const month = pad(targetDate.getMonth() + 1);
  const day = pad(targetDate.getDate());
  const hours = pad(targetDate.getHours());
  const minutes = pad(targetDate.getMinutes());
  const seconds = pad(targetDate.getSeconds());

  // Format SQLite & input datetime-local
  const formattedSql = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  const formattedInput = `${year}-${month}-${day}T${hours}:${minutes}`;

  return {
    date: targetDate,
    formatted: formattedSql,
    formattedInput: formattedInput,
    gapMinutes: gapMinutes
  };
}

/**
 * 10 Jadwal Slot Harian Khusus Tema Pejuang Hutang & Ikhtiar Digital
 */
const DAILY_10_SLOTS = [
  { time: '07:15', theme: 'Gaji Numpang Lewat & Tekad Belajar', prompt: 'Kutipan tentang gaji numpang lewat buat bayar cicilan dan pinjol, serta tekad pelan-pelan belajar peluang baru dari internet.' },
  { time: '08:45', theme: 'Harapan di Balik Hutang Menumpuk', prompt: 'Kutipan tentang saat hutang menumpuk dunia terasa sempit, tapi harapan selalu ada selama mau belajar produk digital atau AI.' },
  { time: '10:30', theme: 'Berjuang Sendirian & Bangun Aset Digital', prompt: 'Kutipan tentang berat dan sepinya berjuang melunasi hutang sendirian, ajakan kurangi gengsi dan bangun aset digital dari rumah.' },
  { time: '12:15', theme: 'Membuang Gengsi Demi Masa Depan', prompt: 'Kutipan tentang hutang yang mengajarkan buang gengsi, saatnya belajar skill baru dan manfaatkan AI untuk jemput rezeki tambahan.' },
  { time: '14:00', theme: 'Ikhtiar Tanpa Modal Toko Fisik', prompt: 'Kutipan tentang memulai jualan produk digital dan affiliate dari layar HP tanpa modal toko fisik.' },
  { time: '15:45', theme: 'Berhenti Pura-Pura Hidup Mapan', prompt: 'Kutipan berhenti pura-pura mapan dan buang gengsi karena cicilan tidak akan lunas hanya dengan menjaga pandangan tetangga.' },
  { time: '17:30', theme: 'Empati untuk Pejuang yang Berhutang', prompt: 'Kutipan jangan mudah menilai orang berhutang karena kita tidak pernah tahu seberat apa perjuangannya melunasi.' },
  { time: '19:15', theme: 'Lelah Jadi Ibadah & Peluang Internet', prompt: 'Kutipan capek boleh tapi jangan menyerah, Allah tidak membebani di luar batas, pelajari peluang internet.' },
  { time: '20:45', theme: 'Sajadah Malam & Air Mata Pejuang', prompt: 'Kutipan tersenyum di hadapan orang tapi menangis di sajadah malam memikirkan cicilan, ikhtiar belajar skill digital bernilai ibadah.' },
  { time: '22:00', theme: 'Tidurlah Tenang, Pertolongan Allah Dekat', prompt: 'Kutipan istirahat malam dengan hati tenang, beban nyata tapi pertolongan Allah lebih besar, esok bangkit berikhtiar lagi.' },
];

/**
 * 10 Kutipan Pilihan Utama Sesuai Tema Hutang/Pinjol & Peluang Digital (Sopan, Membumi, Religius)
 */
const CURATED_10_QUOTES = [
  "Gaji numpang lewat buat bayar cicilan dan pinjol itu rasanya capek banget. Nggak apa-apa, pelan-pelan kita lunasi sambil terus belajar cari peluang penghasilan baru dari internet.",
  "Di saat hutang menumpuk, rasanya dunia sempit sekali. Tapi selama kita masih mau belajar hal baru, entah itu jualan produk digital atau manfaatin AI, jalan keluar itu selalu ada.",
  "Berjuang melunasi hutang sendirian itu berat dan sepi. Jaga kesehatan mentalmu, kurangi gengsi, mari pelan-pelan bangun aset digital kecil-kecilan dari rumah untuk bantu melunasi.",
  "Hutang mengajarkan kita satu hal berharga: buang gengsi setinggi langit. Sekarang saatnya belajar skill baru, manfaatkan teknologi AI dari rumah untuk jemput rezeki tambahan.",
  "Nggak ada modal buat buka toko fisik? Jangan berkecil hati. Produk digital dan program affiliate bisa dimulai dari layar HP. Yang penting niat lunas hutang jangan pernah padam.",
  "Berhenti pura-pura hidup mapan di depan orang lain. Buang gengsi jauh-jauh, cicilan nggak bakal lunas kalau kita cuma sibuk jaga pandangan orang lain.",
  "Jangan mudah menilai orang yang memiliki hutang. Kita mungkin tahu nominalnya, tapi kita tidak pernah tahu seberapa berat usahanya untuk melunasi dan bangkit dari nol.",
  "Capek boleh, istirahat silakan. Tapi jangan menyerah. Allah tidak membebani di luar batas kemampuan kita. Pelajari peluang baru dari internet, cicilan ini pasti selesai pada waktunya.",
  "Di hadapan orang lain kita tersenyum kuat, tapi di atas sajadah malam air mata tumpah memikirkan cicilan. Kuatkan pundakmu, setiap ikhtiarmu belajar skill digital hari ini bernilai ibadah.",
  "Tidurlah dengan tenang malam ini. Beban hutang memang nyata, tapi pertolongan Allah jauh lebih besar. Esok kita bangun lagi, belajar lagi, dan ikhtiar lagi sampai lunas."
];

/**
 * Menyusun caption panjang, mendalam, dan religius sesuai 6 struktur yang diminta:
 * 1. Pembuka (Hook): Validasi ujian finansial & Allah menempa hamba-Nya
 * 2. Empati Realistis: Gambaran pahit gaji numpang lewat, lelah pikiran malam hari, pura-pura kuat
 * 3. Refleksi Diri (Titik Balik): Hutang meruntuhkan gengsi & menyadarkan pentingnya belajar hal baru
 * 4. Jalan Keluar (Ikhtiar Digital): Harapan penghasilan dari rumah (produk digital, affiliate, AI)
 * 5. Doa Penutup: Doa menyentuh untuk lelah & ikhtiar belajar, ditutup 'Aamiin ya Rabb'
 * 6. CTA: Ajak ketik 'BISMILLAH, BANGKIT DAN LUNAS'
 */
function buildTailoredCaption(quoteText, theme = '') {
  const q = (quoteText || '').toLowerCase();

  // Variasi bagian pembuka & empati yang disesuaikan secara natural dengan isi kutipan
  let specificHook = 'Terkadang, ujian terberat dalam hidup bukanlah saat tubuh kita sakit, melainkan ketika beban finansial dan cicilan pinjol terasa mencekik leher hingga dada sesak tak menentu.';
  let specificEmpati = 'Ada hari-hari di mana setiap tanggal gajian tiba, uang itu rasanya hanya sekadar numpang lewat beberapa menit sebelum ludes ditransfer ke tagihan. Malam hari pikiran berputar tak bisa tidur menghitung angka-angka, namun pagi harinya kita harus memasang wajah tersenyum dan berpura-pura kuat di depan anak, pasangan, atau rekan kerja.';
  let specificRefleksi = 'Namun percayalah, ujian hutang ini bukan hukuman bahwa Allah meninggalkan kita. Justru ini adalah cara Allah merontokkan ego dan gengsi semu yang selama ini kita pertahankan. Hutang ini memaksa kita menundukkan kepala, membuang rasa malu yang tidak perlu, dan membuka hati untuk mau belajar hal baru demi menafkahi keluarga dengan cara yang terhormat.';
  let specificIkhtiar = 'Jangan pernah berputus asa dari luasnya rahmat Allah. Jalan keluar selalu ada bagi siapa saja yang mau melangkah. Hari ini, pintu rezeki tidak hanya ada di kantor atau ruko fisik. Dari sudut rumah kita, dengan sebuah ponsel dan laptop, kita bisa mulai membangun ikhtiar baru: menjual produk digital (seperti template, panduan, karya kreatif), bergabung ke program affiliate tanpa perlu modal stok barang, atau memanfaatkan kecerdasan buatan (AI) untuk membantu pekerjaan mencari uang yang halal.';

  if (q.includes('gaji') || q.includes('numpang lewat')) {
    specificHook = 'Pernahkah merasakan saat saldo rekening baru saja masuk, tapi dalam hitungan menit langsung ludes tak bersisa hanya untuk menutup cicilan dan pinjol? Rasanya luar biasa melelahkan.';
    specificEmpati = 'Gaji yang kita perjuangkan sebulan penuh dengan peluh keringat rasanya hanya numpang lewat. Tiap malam terbayang jatuh tempo berikutnya, dada terasa sempit, dan batin menjerit lelah. Tapi esok pagi, kita tetap harus melangkah keluar rumah dengan senyum, menyembunyikan segala beban agar orang-orang yang kita sayangi tidak ikut cemas.';
  } else if (q.includes('gengsi') || q.includes('pura-pura')) {
    specificHook = 'Salah satu beban terberat saat terlilit hutang bukanlah bunganya, melainkan rasa gengsi dan takut dihakimi oleh pandangan orang lain di sekitar kita.';
    specificEmpati = 'Berapa banyak energi yang habis terkuras hanya demi terlihat baik-baik saja dan tetap mapan di mata tetangga atau teman? Padahal di balik pintu kamar, pikiran kalut memikirkan tagihan yang tak kunjung reda. Menjaga gengsi tidak akan pernah melunasi sepeser pun cicilan kita.';
    specificRefleksi = 'Hutang ini menjadi tamparan keras yang menyadarkan kita: buang gengsi setinggi langit itu ke tempat sampah. Hidup sederhana dan jujur dengan kondisi diri sendiri jauh lebih menenangkan. Mulai sekarang, rendahkan hati untuk belajar skill baru dari nol.';
  } else if (q.includes('sendirian') || q.includes('sepi') || q.includes('mental')) {
    specificHook = 'Berjuang keluar dari jeratan hutang dan pinjol sendirian itu adalah salah satu fase paling sepi dan menguji kesehatan mental seseorang.';
    specificEmpati = 'Tak ada tempat untuk bercerita karena takut membebani keluarga atau khawatir dihakimi teman. Tiap malam bertarung dengan kecemasan, menatap langit-langit kamar sambil bertanya-tanya kapan semua beban ini akan berakhir. Rasa lelah ini sangat valid dan nyata.';
    specificRefleksi = 'Tapi ingatlah, kamu tidak benar-benar sendirian. Allah sedang menempa ketangguhan mentalmu lewat jalan terjal ini agar kamu menjadi pribadi yang jauh lebih bijak dan berakar kuat.';
  } else if (q.includes('modal') || q.includes('toko') || q.includes('affiliate')) {
    specificHook = 'Sering kali ketika ingin bangkit mencari rezeki tambahan, pikiran kita terhalang oleh satu kata: modal. Dari mana modalnya kalau untuk makan sehari-hari saja masih pas-pasan?';
    specificEmpati = 'Melihat orang lain mudah berbisnis dengan modal besar terkadang membuat hati ciut. Ditambah teror pesan tagihan yang datang silih berganti, rasanya jalan keluar begitu tertutup rapat.';
    specificIkhtiar = 'Namun Alhamdulillah, Allah membuka pintu zaman digital saat ini. Kita tidak butuh ruko mewah atau stok barang ratusan juta. Cukup dengan ponsel di genggaman, kita bisa mulai belajar menjadi affiliate terpercaya, membuat produk digital sederhana dari pengalaman sendiri, dan memanfaatkan tools AI gratisan untuk membantu promosi halal.';
  } else if (q.includes('sajadah') || q.includes('air mata') || q.includes('malam')) {
    specificHook = 'Hanya orang-orang yang pernah merasakan tercekik hutang dan bunganya yang mengerti betapa beratnya menahan tangis di hadapan orang lain, lalu menumpahkannya sejadi-jadinya di atas sajadah malam.';
    specificEmpati = 'Di hadapan dunia kita terlihat tegar, tapi begitu sujud dalam kesunyian malam, air mata tak terbendung memohon ampun dan pertolongan atas amanah hutang yang terasa menindih pundak.';
    specificRefleksi = 'Air mata itu bukan tanda kelemahan, melainkan bukti ketundukan hamba kepada Sang Pencipta. Ujian ini mengembalikan kita ke pelukan Allah dengan hati yang remuk dan bersih dari kesombongan.';
  } else if (q.includes('tidur') || q.includes('damai') || q.includes('esok')) {
    specificHook = 'Bagi siapa pun yang malam ini dadanya terasa sesak memikirkan cicilan yang kian mendekati jatuh tempo, tenangkanlah sejenak hatimu.';
    specificEmpati = 'Menyiksa diri dengan overthinking sepanjang malam tidak akan langsung melunasi angka-angka di rekeningmu. Tubuh dan jiwamu butuh jeda untuk bernapas agar esok punya kekuatan baru untuk berikhtiar.';
    specificRefleksi = 'Beban hutangmu memang nyata dan besar, tapi jangan lupa bahwa Allah Maha Besar dan pertolongan-Nya tidak pernah terlambat sedetik pun.';
  }

  return `"${quoteText}"

${specificHook}

${specificEmpati}

${specificRefleksi}

${specificIkhtiar}

Ya Allah, Ya Razzaq, Tuhan Yang Maha Melapangkan...
Engkau Maha Mengetahui setiap tetes peluh perjuangan kami, air mata yang kami sembunyikan di atas sajadah malam, dan lelahnya ikhtiar kami yang sedang belajar mencari nafkah halal dari rumah hari ini. Berkahilah setiap ketukan jemari kami saat mempelajari produk digital, affiliate, dan teknologi AI. Lapangkan rezeki kami dari pintu yang tak disangka-sangka, kuatkan pundak kami, dan mampukan kami melunasi seluruh amanah hutang ini hingga tuntas tanpa tersisa, agar hati kami dan keluarga kembali tenang dalam naungan ridho-Mu.
Aamiin ya Rabb.

Mari saling merangkul, mendoakan, dan menguatkan sesama pejuang yang sedang berproses. Kuatkan tekadmu, ketik di kolom komentar:
👉 "BISMILLAH, BANGKIT DAN LUNAS" 👇✨

#PejuangHutang #LunasHutang #BebasPinjol #IkhtiarDigital #ProdukDigital #BelajarAI #AffiliateMarketing #RezekiHalal #Tawakal #BangkitFinansial`;
}

/**
 * Menghitung 10 jadwal tayang harian dengan variasi menit alami (human-like jitter)
 * @param {boolean} forceTomorrow - Jika true, jadwalkan untuk besok
 */
function getDaily10ScheduleTimes(forceTomorrow = false) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');

  // Tentukan tanggal target
  const targetDate = new Date(now);
  if (forceTomorrow) {
    targetDate.setDate(targetDate.getDate() + 1);
  }

  return DAILY_10_SLOTS.map((slot, index) => {
    const [h, m] = slot.time.split(':').map(Number);
    // Tambahkan variasi acak ± 3 hingga 9 menit
    const jitter = Math.floor(Math.random() * 13) - 6; // -6 s/d +6 menit
    
    const slotDate = new Date(targetDate);
    slotDate.setHours(h, m + jitter, 0, 0);

    // Jika tanpa forceTomorrow tapi jam slot hari ini sudah lewat lebih dari 10 menit
    if (!forceTomorrow && slotDate.getTime() <= now.getTime() - 10 * 60 * 1000) {
      // Geser slot yang sudah lewat ini ke hari berikutnya
      slotDate.setDate(slotDate.getDate() + 1);
    }

    const year = slotDate.getFullYear();
    const month = pad(slotDate.getMonth() + 1);
    const day = pad(slotDate.getDate());
    const hours = pad(slotDate.getHours());
    const minutes = pad(slotDate.getMinutes());
    const seconds = pad(slotDate.getSeconds());

    return {
      index: index + 1,
      targetTime: slot.time,
      theme: slot.theme,
      prompt: slot.prompt,
      defaultQuote: CURATED_10_QUOTES[index % CURATED_10_QUOTES.length],
      defaultCaption: buildTailoredCaption(CURATED_10_QUOTES[index % CURATED_10_QUOTES.length], slot.theme),
      date: slotDate,
      formattedSql: `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
      formattedInput: `${year}-${month}-${day}T${hours}:${minutes}`,
    };
  });
}

/**
 * Mengeksekusi pembuatan 10 Quote Card foto dan menjadwalkannya sepanjang hari
 */
async function executeDaily10Generation({ forceTomorrow = false, customQuotes = null, status = 'scheduled' } = {}) {
  const { renderQuoteCardImage } = require('./quoteCardGenerator');
  const slots = getDaily10ScheduleTimes(forceTomorrow);
  const createdPosts = [];

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const quoteText = (customQuotes && customQuotes[i]) || slot.defaultQuote;

    try {
      // Render gambar PNG
      const renderRes = await renderQuoteCardImage({
        quote: quoteText,
      });

      const finalPath = renderRes.relativePath;
      const caption = buildTailoredCaption(quoteText, slot.theme);

      const insertRes = await dbRun(
        'INSERT INTO posts (content, status, scheduled_at, source, image_path, quote_text) VALUES (?, ?, ?, ?, ?, ?)',
        [caption, status, slot.formattedSql, 'auto_10_daily', finalPath, quoteText]
      );

      const newPost = await dbGet('SELECT * FROM posts WHERE id = ?', [insertRes.id]);
      createdPosts.push({
        post: newPost,
        slot: slot.targetTime,
        theme: slot.theme,
        image: finalPath,
      });
    } catch (itemErr) {
      console.error(`[Daily 10] Gagal membuat post slot #${i + 1} (${slot.targetTime}):`, itemErr.message);
    }
  }

  await dbRun(
    'INSERT INTO logs (type, status, message) VALUES (?, ?, ?)',
    ['post', 'sukses', `Berhasil membuat & menjadwalkan 10 quote card foto bergambar harian (${createdPosts.length} post aktif)`]
  );

  return createdPosts;
}

module.exports = {
  getNextAvailableScheduleTime,
  getDaily10ScheduleTimes,
  buildTailoredCaption,
  executeDaily10Generation,
  DAILY_10_SLOTS,
  CURATED_10_QUOTES,
};


