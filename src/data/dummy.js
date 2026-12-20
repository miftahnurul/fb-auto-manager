// Data dummy untuk Tahap 1 (Frontend)

export const dummyPosts = [
  {
    id: 1,
    content: 'Tips produktif: Mulai hari dengan 3 prioritas utama. Fokus pada satu tugas dalam satu waktu. Istirahat 5 menit setiap 25 menit kerja. 💪 #Produktivitas #Tips',
    status: 'posted',
    scheduled_at: '2026-10-20T08:00:00',
    posted_at: '2026-10-20T08:01:23',
    source: 'ai',
  },
  {
    id: 2,
    content: 'Tahukah kamu? Membaca 15 menit sehari bisa meningkatkan konsentrasi dan mengurangi stres hingga 68%. Yuk mulai kebiasaan membaca! 📚 #Membaca #SelfImprovement',
    status: 'scheduled',
    scheduled_at: '2026-10-20T12:00:00',
    posted_at: null,
    source: 'ai',
  },
  {
    id: 3,
    content: 'Pagi yang cerah untuk memulai hari! Semangat menjalani aktivitas hari ini. Jangan lupa sarapan dan minum air putih ya! ☀️ #SelamatPagi #Motivasi',
    status: 'draft',
    scheduled_at: null,
    posted_at: null,
    source: 'manual',
  },
  {
    id: 4,
    content: 'Investasi terbaik adalah investasi pada diri sendiri. Belajar hal baru setiap hari, sekecil apapun itu. 🚀 #BelajarTerus #Growth',
    status: 'draft',
    scheduled_at: null,
    posted_at: null,
    source: 'ai',
  },
  {
    id: 5,
    content: 'Weekend adalah waktu terbaik untuk refleksi. Apa pencapaian terbesar kamu minggu ini? Share di kolom komentar! 🎯 #Weekend #Refleksi',
    status: 'failed',
    scheduled_at: '2026-10-19T18:00:00',
    posted_at: null,
    source: 'ai',
  },
]

export const dummyContentBank = [
  {
    id: 1,
    content: 'Kesuksesan bukan tentang seberapa cepat kamu sampai, tapi seberapa konsisten kamu melangkah. 🏃 #Motivasi #Konsisten',
    category: 'Motivasi',
    source: 'ai',
    created_at: '2026-10-18T10:30:00',
  },
  {
    id: 2,
    content: '5 Kebiasaan pagi orang sukses:\n1. Bangun pagi\n2. Olahraga\n3. Meditasi\n4. Baca buku\n5. Tulis jurnal\n\nMana yang sudah kamu lakukan? 💡',
    category: 'Tips',
    source: 'manual',
    created_at: '2026-10-17T14:20:00',
  },
  {
    id: 3,
    content: 'Fun fact: Otak manusia memproses gambar 60.000 kali lebih cepat dari teks. Itulah kenapa konten visual lebih mudah diingat! 🧠 #FunFact',
    category: 'Edukasi',
    source: 'ai',
    created_at: '2026-10-16T09:15:00',
  },
  {
    id: 4,
    content: 'Jangan takut gagal. Setiap kegagalan adalah pelajaran berharga yang membawa kamu lebih dekat ke kesuksesan. 💪 #JanganMenyerah',
    category: 'Motivasi',
    source: 'ai',
    created_at: '2026-10-15T16:45:00',
  },
  {
    id: 5,
    content: 'Cara mudah jaga kesehatan mental:\n- Tidur cukup 7-8 jam\n- Olahraga rutin\n- Kurangi screen time\n- Cerita ke orang terdekat\n\n❤️ #KesehatanMental',
    category: 'Kesehatan',
    source: 'manual',
    created_at: '2026-10-14T11:00:00',
  },
]

export const dummyReplySettings = {
  template_text: 'Halo! Terima kasih sudah menghubungi kami. Pesan Anda sudah kami terima dan akan segera diproses. Mohon ditunggu ya! 🙏',
  is_active: true,
}

export const dummyRepliedUsers = []

export const dummyLogs = [
  { id: 1, type: 'post', status: 'sukses', message: 'Berhasil posting konten ke Facebook', created_at: '2026-10-20T08:01:23' },
  { id: 2, type: 'reply', status: 'sukses', message: 'Membalas pesan dari Ahmad Rizki', created_at: '2026-10-20T07:15:00' },
  { id: 3, type: 'reply', status: 'sukses', message: 'Membalas pesan dari Siti Nurhaliza', created_at: '2026-10-20T06:45:00' },
  { id: 4, type: 'post', status: 'gagal', message: 'Gagal posting: adaptor integrasi belum dikonfigurasi', created_at: '2026-10-19T18:00:00' },
  { id: 5, type: 'reply', status: 'sukses', message: 'Membalas pesan dari Budi Santoso', created_at: '2026-10-19T21:30:00' },
  { id: 6, type: 'reply', status: 'sukses', message: 'Membalas pesan dari Dewi Lestari', created_at: '2026-10-19T19:10:00' },
  { id: 7, type: 'post', status: 'sukses', message: 'Berhasil posting konten tentang tips produktif', created_at: '2026-10-19T12:00:00' },
  { id: 8, type: 'reply', status: 'gagal', message: 'Gagal membalas: Pesan tidak ditemukan', created_at: '2026-10-19T10:30:00' },
  { id: 9, type: 'reply', status: 'sukses', message: 'Membalas pesan dari Eko Prasetyo', created_at: '2026-10-19T15:22:00' },
  { id: 10, type: 'post', status: 'sukses', message: 'Berhasil posting konten motivasi pagi', created_at: '2026-10-18T08:00:00' },
]

export const dummySettings = {
  facebook_connected: true,
  facebook_name: 'FB Auto Manager',
  default_schedule_time: '08:00',
  min_delay: 30,
  max_delay: 120,
  topic: 'Motivasi, Tips Produktivitas, Self Improvement',
  auto_mode: false,
}

export const dummyStats = {
  posts_today: 1,
  replies_today: 2,
  total_posts: 15,
  total_replies: 42,
  success_rate: 92,
}
