import { useState, useEffect } from 'react'
import api from '../services/api'
import QuoteCardPreview from '../components/QuoteCardPreview'

// Helper untuk menyusun caption storytelling religius 6 bagian yang disesuaikan dengan isi kutipan
function generateTailoredCaption(quoteText = '') {
  const q = quoteText.toLowerCase()

  let specificHook = 'Terkadang, ujian terberat dalam hidup bukanlah saat tubuh kita sakit, melainkan ketika beban finansial dan cicilan pinjol terasa mencekik leher hingga dada sesak tak menentu.'
  let specificEmpati = 'Ada hari-hari di mana setiap tanggal gajian tiba, uang itu rasanya hanya sekadar numpang lewat beberapa menit sebelum ludes ditransfer ke tagihan. Malam hari pikiran berputar tak bisa tidur menghitung angka-angka, namun pagi harinya kita harus memasang wajah tersenyum dan berpura-pura kuat di depan anak, pasangan, atau rekan kerja.'
  let specificRefleksi = 'Namun percayalah, ujian hutang ini bukan hukuman bahwa Allah membenci kita. Justru ini adalah cara Allah merontokkan ego dan gengsi semu yang selama ini kita pertahankan. Hutang ini memaksa kita menundukkan kepala, membuang rasa malu yang tidak perlu, dan membuka hati untuk mau belajar hal baru demi menafkahi keluarga dengan cara yang terhormat.'
  let specificIkhtiar = 'Jangan pernah berputus asa dari luasnya rahmat Allah. Jalan keluar selalu ada bagi siapa saja yang mau melangkah. Hari ini, pintu rezeki tidak hanya ada di kantor atau ruko fisik. Dari sudut rumah kita, dengan sebuah ponsel dan laptop, kita bisa mulai membangun ikhtiar baru: menjual produk digital (seperti template, panduan, karya kreatif), bergabung ke program affiliate tanpa perlu modal stok barang, atau memanfaatkan kecerdasan buatan (AI) untuk membantu pekerjaan mencari uang yang halal.'

  if (q.includes('gaji') || q.includes('numpang lewat')) {
    specificHook = 'Pernahkah merasakan saat saldo rekening baru saja masuk, tapi dalam hitungan menit langsung ludes tak bersisa hanya untuk menutup cicilan dan pinjol? Rasanya luar biasa melelahkan.'
    specificEmpati = 'Gaji yang kita perjuangkan sebulan penuh dengan peluh keringat rasanya hanya numpang lewat. Tiap malam terbayang jatuh tempo berikutnya, dada terasa sempit, dan batin menjerit lelah. Tapi esok pagi, kita tetap harus melangkah keluar rumah dengan senyum, menyembunyikan segala beban agar orang-orang yang kita sayangi tidak ikut cemas.'
  } else if (q.includes('gengsi') || q.includes('pura-pura')) {
    specificHook = 'Salah satu beban terberat saat terlilit hutang bukanlah bunganya, melainkan rasa gengsi dan takut dihakimi oleh pandangan orang lain di sekitar kita.'
    specificEmpati = 'Berapa banyak energi yang habis terkuras hanya demi terlihat baik-baik saja dan tetap mapan di mata tetangga atau teman? Padahal di balik pintu kamar, pikiran kalut memikirkan tagihan yang tak kunjung reda. Menjaga gengsi tidak akan pernah melunasi sepeser pun cicilan kita.'
    specificRefleksi = 'Hutang ini menjadi tamparan keras yang menyadarkan kita: buang gengsi setinggi langit itu ke tempat sampah. Hidup sederhana dan jujur dengan kondisi diri sendiri jauh lebih menenangkan. Mulai sekarang, rendahkan hati untuk belajar skill baru dari nol.'
  } else if (q.includes('sendirian') || q.includes('sepi') || q.includes('mental')) {
    specificHook = 'Berjuang keluar dari jeratan hutang dan pinjol sendirian itu adalah salah satu fase paling sepi dan menguji kesehatan mental seseorang.'
    specificEmpati = 'Tak ada tempat untuk bercerita karena takut membebani keluarga atau khawatir dihakimi teman. Tiap malam bertarung dengan kecemasan, menatap langit-langit kamar sambil bertanya-tanya kapan semua beban ini akan berakhir. Rasa lelah ini sangat valid dan nyata.'
    specificRefleksi = 'Tapi ingatlah, kamu tidak benar-benar sendirian. Allah sedang menempa ketangguhan mentalmu lewat jalan terjal ini agar kamu menjadi pribadi yang jauh lebih bijak dan berakar kuat.'
  } else if (q.includes('modal') || q.includes('toko') || q.includes('affiliate')) {
    specificHook = 'Sering kali ketika ingin bangkit mencari rezeki tambahan, pikiran kita terhalang oleh satu kata: modal. Dari mana modalnya kalau untuk makan sehari-hari saja masih pas-pasan?'
    specificEmpati = 'Melihat orang lain mudah berbisnis dengan modal besar terkadang membuat hati ciut. Ditambah teror pesan tagihan yang datang silih berganti, rasanya jalan keluar begitu tertutup rapat.'
    specificIkhtiar = 'Namun Alhamdulillah, Allah membuka pintu zaman digital saat ini. Kita tidak butuh ruko mewah atau stok barang ratusan juta. Cukup dengan ponsel di genggaman, kita bisa mulai belajar menjadi affiliate terpercaya, membuat produk digital sederhana dari pengalaman sendiri, dan memanfaatkan tools AI gratisan untuk membantu promosi halal.'
  } else if (q.includes('sajadah') || q.includes('air mata') || q.includes('malam')) {
    specificHook = 'Hanya orang-orang yang pernah merasakan tercekik hutang dan bunganya yang mengerti betapa beratnya menahan tangis di hadapan orang lain, lalu menumpahkannya sejadi-jadinya di atas sajadah malam.'
    specificEmpati = 'Di hadapan dunia kita terlihat tegar, tapi begitu sujud dalam kesunyian malam, air mata tak terbendung memohon ampun dan pertolongan atas amanah hutang yang terasa menindih pundak.'
    specificRefleksi = 'Air mata itu bukan tanda kelemahan, melainkan bukti ketundukan hamba kepada Sang Pencipta. Ujian ini mengembalikan kita ke pelukan Allah dengan hati yang remuk dan bersih dari kesombongan.'
  } else if (q.includes('tidur') || q.includes('damai') || q.includes('esok')) {
    specificHook = 'Bagi siapa pun yang malam ini dadanya terasa sesak memikirkan cicilan yang kian mendekati jatuh tempo, tenangkanlah sejenak hatimu.'
    specificEmpati = 'Menyiksa diri dengan overthinking sepanjang malam tidak akan langsung melunasi angka-angka di rekeningmu. Tubuh dan jiwamu butuh jeda untuk bernapas agar esok punya kekuatan baru untuk berikhtiar.'
    specificRefleksi = 'Beban hutangmu memang nyata dan besar, tapi jangan lupa bahwa Allah Maha Besar dan pertolongan-Nya tidak pernah terlambat sedetik pun.'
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

#PejuangHutang #LunasHutang #BebasPinjol #IkhtiarDigital #ProdukDigital #BelajarAI #AffiliateMarketing #RezekiHalal #Tawakal #BangkitFinansial`
}

const DEFAULT_QUOTE = "Gaji numpang lewat buat bayar cicilan dan pinjol itu rasanya capek banget. Nggak apa-apa, pelan-pelan kita lunasi sambil terus belajar cari peluang penghasilan baru dari internet."

export default function Konten() {
  const [activeTab, setActiveTab] = useState('posts') // 'posts' | 'bank'
  const [posts, setPosts] = useState([])
  const [contentBank, setContentBank] = useState([])
  const [settings, setSettings] = useState({
    quote_author_name: 'Creator',
    quote_author_handle: '@creator',
    quote_author_avatar: '/uploads/avatars/profile.png',
  })
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')

  // Edit post modal
  const [showEditor, setShowEditor] = useState(false)
  const [editingPost, setEditingPost] = useState(null)
  const [editorContent, setEditorContent] = useState('')
  const [editorSchedule, setEditorSchedule] = useState('')

  // Generating state
  const [isGenerating, setIsGenerating] = useState(false)
  const [publishingId, setPublishingId] = useState(null)

  // Quote Card Generator Modal State
  const [showQuoteModal, setShowQuoteModal] = useState(false)
  const [quoteInput, setQuoteInput] = useState(DEFAULT_QUOTE)
  const [quoteCaption, setQuoteCaption] = useState(generateTailoredCaption(DEFAULT_QUOTE))
  const [quoteStatus, setQuoteStatus] = useState('scheduled')
  const [quoteScheduleTime, setQuoteScheduleTime] = useState('')
  const [quoteCardLoading, setQuoteCardLoading] = useState(false)

  // 10 Daily Quote Posts Modal State
  const [showDaily10Modal, setShowDaily10Modal] = useState(false)
  const [dailySlots, setDailySlots] = useState([])
  const [daily10Loading, setDaily10Loading] = useState(false)
  const [forceTomorrow, setForceTomorrow] = useState(false)

  // Image lightbox preview
  const [selectedPreviewImage, setSelectedPreviewImage] = useState(null)

  const handlePublishNow = async (post) => {
    if (!confirm(`Posting konten ini ke Facebook sekarang?\n\n"${post.content.slice(0, 60)}..."`)) return
    setPublishingId(post.id)
    try {
      await api.publishNow(post.id)
      alert('Berhasil diposting ke Facebook!')
      await fetchPosts()
    } catch (err) {
      alert('Gagal posting: ' + err.message)
      await fetchPosts()
    } finally {
      setPublishingId(null)
    }
  }

  // Bank konten modal
  const [showBankEditor, setShowBankEditor] = useState(false)
  const [bankContent, setBankContent] = useState('')
  const [bankCategory, setBankCategory] = useState('')

  const fetchSettings = async () => {
    try {
      const res = await api.getSettings()
      if (res.data) setSettings(res.data)
    } catch {}
  }

  const fetchPosts = async () => {
    try {
      const res = await api.getPosts(filterStatus)
      if (res.data) setPosts(res.data)
    } catch (err) {
      console.error('Gagal mengambil daftar post:', err)
    }
  }

  const fetchContentBank = async () => {
    try {
      const res = await api.getContentBank()
      if (res.data) setContentBank(res.data)
    } catch (err) {
      console.error('Gagal mengambil bank konten:', err)
    }
  }

  useEffect(() => {
    setLoading(true)
    Promise.all([fetchPosts(), fetchContentBank(), fetchSettings()]).finally(() => setLoading(false))
  }, [filterStatus])

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  const statusBadge = (status) => {
    const styles = {
      draft: 'bg-surface-100 text-surface-600',
      scheduled: 'bg-blue-50 text-blue-600',
      posted: 'bg-emerald-50 text-emerald-600',
      failed: 'bg-red-50 text-red-600',
    }
    const labels = {
      draft: 'Draft',
      scheduled: 'Terjadwal',
      posted: 'Terposting',
      failed: 'Gagal',
    }
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[status] || styles.draft}`}>
        {labels[status] || status}
      </span>
    )
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      const res = await api.generateContent({ saveAsDraft: true })
      if (res.data && res.data.post) {
        setPosts([res.data.post, ...posts])
      } else {
        await fetchPosts()
      }
    } catch (err) {
      alert('Gagal generate konten: ' + err.message)
    } finally {
      setIsGenerating(false)
    }
  }

  // Handlers untuk Quote Card & 10 Post Harian
  const handleOpenDaily10 = async () => {
    try {
      setDaily10Loading(true)
      const res = await api.getDailySlots(forceTomorrow)
      if (res.data) setDailySlots(res.data)
      setShowDaily10Modal(true)
    } catch (err) {
      alert('Gagal memuat slot jadwal harian: ' + err.message)
    } finally {
      setDaily10Loading(false)
    }
  }

  const handleExecuteDaily10 = async () => {
    setDaily10Loading(true)
    try {
      const res = await api.generateDaily10({
        forceTomorrow,
        status: 'scheduled',
      })
      alert(res.message || '10 Quote Cards bergambar berhasil dibuat dan dijadwalkan!')
      setShowDaily10Modal(false)
      await fetchPosts()
    } catch (err) {
      alert('Gagal membuat 10 konten harian: ' + err.message)
    } finally {
      setDaily10Loading(false)
    }
  }

  const handleSaveQuoteCard = async () => {
    if (!quoteInput.trim()) {
      alert('Teks kutipan tidak boleh kosong.')
      return
    }
    setQuoteCardLoading(true)
    try {
      await api.generateQuoteCard({
        quote: quoteInput.trim(),
        caption: quoteCaption.trim() || undefined,
        status: quoteStatus,
        scheduled_at: quoteScheduleTime || undefined,
        saveAsPost: true,
      })
      alert('Quote Card bergambar berhasil dibuat!')
      setShowQuoteModal(false)
      await fetchPosts()
    } catch (err) {
      alert('Gagal membuat Quote Card: ' + err.message)
    } finally {
      setQuoteCardLoading(false)
    }
  }

  const handleRandomQuoteIdea = () => {
    const ideas = [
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
    ]
    const random = ideas[Math.floor(Math.random() * ideas.length)]
    setQuoteInput(random)
    setQuoteCaption(generateTailoredCaption(random))
  }

  const handleEdit = (post) => {
    setEditingPost(post)
    setEditorContent(post.content)
    setEditorSchedule(post.scheduled_at ? post.scheduled_at.slice(0, 16) : '')
    setShowEditor(true)
  }

  const handleSetAutoSchedule = async () => {
    try {
      const res = await api.getNextScheduleTime()
      if (res.data && res.data.formattedInput) {
        setEditorSchedule(res.data.formattedInput)
      }
    } catch (err) {
      alert('Gagal mengambil jadwal otomatis: ' + err.message)
    }
  }

  const handleAutoScheduleDrafts = async () => {
    const draftCount = posts.filter(p => p.status === 'draft').length
    if (draftCount === 0) {
      alert('Tidak ada konten draft yang perlu dijadwalkan.')
      return
    }
    if (!confirm(`Jadwalkan ${draftCount} konten draft secara otomatis dengan selisih 10-15 menit agar tidak bertabrakan?`)) return
    try {
      const res = await api.autoScheduleDrafts()
      alert(res.message || 'Draft berhasil dijadwalkan!')
      await fetchPosts()
    } catch (err) {
      alert('Gagal menjadwalkan otomatis: ' + err.message)
    }
  }

  const handleSave = async () => {
    if (!editingPost) return
    try {
      const updatedStatus = editorSchedule ? 'scheduled' : 'draft'
      const res = await api.updatePost(editingPost.id, {
        content: editorContent,
        scheduled_at: editorSchedule || null,
        status: updatedStatus,
      })
      setPosts(posts.map(p => (p.id === editingPost.id ? res.data : p)))
      setShowEditor(false)
      setEditingPost(null)
    } catch (err) {
      alert('Gagal menyimpan perubahan: ' + err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus konten ini?')) return
    try {
      await api.deletePost(id)
      setPosts(posts.filter(p => p.id !== id))
    } catch (err) {
      alert('Gagal menghapus: ' + err.message)
    }
  }

  const handleSaveToBank = async (post) => {
    try {
      const res = await api.createContentBank({
        content: post.content,
        category: 'Umum',
        source: post.source || 'manual',
      })
      setContentBank([res.data, ...contentBank])
      alert('Konten berhasil disimpan ke Bank Konten!')
    } catch (err) {
      alert('Gagal menyimpan ke Bank: ' + err.message)
    }
  }

  const handleUseFromBank = async (bankItem) => {
    try {
      const res = await api.createPost({
        content: bankItem.content,
        status: 'draft',
        source: bankItem.source,
      })
      setPosts([res.data, ...posts])
      setActiveTab('posts')
    } catch (err) {
      alert('Gagal menambahkan dari bank: ' + err.message)
    }
  }

  const handleAddToBank = async () => {
    if (!bankContent.trim()) return
    try {
      const res = await api.createContentBank({
        content: bankContent,
        category: bankCategory || 'Umum',
        source: 'manual',
      })
      setContentBank([res.data, ...contentBank])
      setBankContent('')
      setBankCategory('')
      setShowBankEditor(false)
    } catch (err) {
      alert('Gagal menambahkan ke bank: ' + err.message)
    }
  }

  const handleDeleteFromBank = async (id) => {
    if (!confirm('Hapus item dari bank konten?')) return
    try {
      await api.deleteContentBank(id)
      setContentBank(contentBank.filter(b => b.id !== id))
    } catch (err) {
      alert('Gagal menghapus: ' + err.message)
    }
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-surface-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('posts')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-smooth ${
              activeTab === 'posts'
                ? 'bg-white text-surface-800 shadow-sm'
                : 'text-surface-500 hover:text-surface-700'
            }`}
          >
            Daftar Konten ({posts.length})
          </button>
          <button
            onClick={() => setActiveTab('bank')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-smooth ${
              activeTab === 'bank'
                ? 'bg-white text-surface-800 shadow-sm'
                : 'text-surface-500 hover:text-surface-700'
            }`}
          >
            Bank Konten ({contentBank.length})
          </button>
        </div>

        {activeTab === 'posts' ? (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleOpenDaily10}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700 shadow-sm transition-all"
              title="Generate 10 Quote Card Otomatis Terjadwal Sepanjang Hari (07:15 - 22:00)"
            >
              <span className="text-base">🚀</span>
              10 Konten Hari Ini
            </button>

            <button
              onClick={() => setShowQuoteModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-smooth"
              title="Buat Kartu Kutipan Bergambar Twitter/X Style"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Buat Quote Card
            </button>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-smooth ${
                isGenerating
                  ? 'bg-surface-100 text-surface-400 cursor-not-allowed'
                  : 'bg-primary-500 text-white hover:bg-primary-600'
              }`}
              title="Generate caption teks biasa"
            >
              {isGenerating ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Teks AI
                </>
              )}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowBankEditor(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-smooth"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Tambah Konten
          </button>
        )}
      </div>

      {/* Posts Tab */}
      {activeTab === 'posts' && (
        <>
          {/* Filter & Action */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2 flex-wrap">
              {['all', 'draft', 'scheduled', 'posted', 'failed'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-smooth ${
                    filterStatus === status
                      ? 'bg-primary-50 text-primary-600 border border-primary-200'
                      : 'bg-white text-surface-500 border border-surface-200 hover:border-surface-300'
                  }`}
                >
                  {status === 'all' ? 'Semua' : status === 'draft' ? 'Draft' : status === 'scheduled' ? 'Terjadwal' : status === 'posted' ? 'Terposting' : 'Gagal'}
                </button>
              ))}
            </div>

            {posts.some(p => p.status === 'draft') && (
              <button
                onClick={handleAutoScheduleDrafts}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg text-xs font-medium transition-smooth"
                title="Jadwalkan semua draft otomatis dengan selisih 10-15 menit agar tidak bertabrakan"
              >
                <svg className="w-3.5 h-3.5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                ⚡ Auto Jadwal Draft (Selisih 10-15m)
              </button>
            )}
          </div>

          {/* Post List */}
          <div className="space-y-3">
            {posts.map((post) => (
              <div key={post.id} className="bg-white rounded-xl border border-surface-200 p-5 card-hover">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  {/* Thumbnail Quote Card jika ada gambar */}
                  {post.image_path && (
                    <div
                      className="relative group cursor-pointer rounded-xl overflow-hidden border border-surface-200 w-28 h-28 sm:w-32 sm:h-32 bg-surface-900 flex-shrink-0 shadow-sm"
                      onClick={() => setSelectedPreviewImage(post.image_path)}
                      title="Klik untuk memperbesar gambar"
                    >
                      <img
                        src={post.image_path}
                        alt="Quote Card"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <span className="absolute bottom-1 right-1 bg-surface-900/80 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                        🔍 Perbesar
                      </span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {statusBadge(post.status)}
                      {post.image_path && (
                        <span className="px-2 py-0.5 rounded text-xs font-semibold flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200">
                          📸 Quote Card
                        </span>
                      )}
                      {post.source === 'ai' && (
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-violet-50 text-violet-600">
                          ✨ AI Teks
                        </span>
                      )}
                      {(post.source === 'auto_10_daily' || post.source === 'auto_10_daily_video') && (
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700">
                          🚀 Slot Harian
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-surface-700 whitespace-pre-line leading-relaxed">{post.content}</p>
                    <div className="flex items-center gap-4 mt-3 text-xs text-surface-400">
                      {post.scheduled_at && (
                        <span className="flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Dijadwalkan: {formatDate(post.scheduled_at)}
                        </span>
                      )}
                      {post.posted_at && (
                        <span className="flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                          Terposting: {formatDate(post.posted_at)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {post.status !== 'posted' && (
                      <button
                        onClick={() => handlePublishNow(post)}
                        disabled={publishingId === post.id}
                        className={`p-2 rounded-lg transition-smooth ${
                          publishingId === post.id
                            ? 'bg-primary-50 text-primary-400 cursor-not-allowed'
                            : 'text-primary-600 hover:bg-primary-50 hover:text-primary-700'
                        }`}
                        title="Publikasikan melalui adaptor integrasi"
                      >
                        {publishingId === post.id ? (
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                          </svg>
                        )}
                      </button>
                    )}
                    <button
                      onClick={() => handleSaveToBank(post)}
                      className="p-2 rounded-lg text-surface-400 hover:bg-amber-50 hover:text-amber-500 transition-smooth"
                      title="Simpan ke Bank"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleEdit(post)}
                      className="p-2 rounded-lg text-surface-400 hover:bg-blue-50 hover:text-blue-500 transition-smooth"
                      title="Edit"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(post.id)}
                      className="p-2 rounded-lg text-surface-400 hover:bg-red-50 hover:text-red-500 transition-smooth"
                      title="Hapus"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {posts.length === 0 && !loading && (
              <div className="text-center py-12">
                <svg className="w-12 h-12 text-surface-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
                <p className="text-sm text-surface-400">Belum ada konten</p>
                <p className="text-xs text-surface-300 mt-1">Klik "Generate Konten AI" untuk membuat konten otomatis</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Bank Konten Tab */}
      {activeTab === 'bank' && (
        <div className="space-y-3">
          {contentBank.map((item) => (
            <div key={item.id} className="bg-white rounded-xl border border-surface-200 p-5 card-hover">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-surface-100 text-surface-600">
                      {item.category}
                    </span>
                    {item.source === 'ai' && (
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-violet-50 text-violet-600">
                        ✨ AI
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-surface-700 whitespace-pre-line leading-relaxed">{item.content}</p>
                  <p className="text-xs text-surface-400 mt-2">Dibuat: {formatDate(item.created_at)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleUseFromBank(item)}
                    className="p-2 rounded-lg text-surface-400 hover:bg-emerald-50 hover:text-emerald-500 transition-smooth"
                    title="Gunakan sebagai post"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDeleteFromBank(item.id)}
                    className="p-2 rounded-lg text-surface-400 hover:bg-red-50 hover:text-red-500 transition-smooth"
                    title="Hapus"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {contentBank.length === 0 && (
            <div className="text-center py-12">
              <svg className="w-12 h-12 text-surface-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              <p className="text-sm text-surface-400">Bank konten kosong</p>
              <p className="text-xs text-surface-300 mt-1">Simpan konten dari daftar post atau tambah manual</p>
            </div>
          )}
        </div>
      )}

      {/* Edit Modal */}
      {showEditor && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4" onClick={() => setShowEditor(false)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-surface-100">
              <h3 className="text-base font-semibold text-surface-800">Edit Konten</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-surface-600 mb-1.5">Konten</label>
                <textarea
                  value={editorContent}
                  onChange={e => setEditorContent(e.target.value)}
                  rows={5}
                  className="w-full px-3 py-2.5 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 resize-none transition-smooth"
                  placeholder="Tulis konten di sini..."
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-surface-600">Jadwal Posting</label>
                  <button
                    type="button"
                    onClick={handleSetAutoSchedule}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 hover:underline"
                    title="Isi jadwal otomatis dengan selisih 10-15 menit dari jadwal terakhir"
                  >
                    ⚡ Auto Jadwal (+10-15m)
                  </button>
                </div>
                <input
                  type="datetime-local"
                  value={editorSchedule}
                  onChange={e => setEditorSchedule(e.target.value)}
                  className="w-full px-3 py-2.5 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-smooth"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-surface-100 flex justify-end gap-2">
              <button
                onClick={() => setShowEditor(false)}
                className="px-4 py-2 text-sm font-medium text-surface-500 hover:bg-surface-50 rounded-lg transition-smooth"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-primary-500 text-white text-sm font-medium rounded-lg hover:bg-primary-600 transition-smooth"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add to Bank Modal */}
      {showBankEditor && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4" onClick={() => setShowBankEditor(false)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-surface-100">
              <h3 className="text-base font-semibold text-surface-800">Tambah ke Bank Konten</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-surface-600 mb-1.5">Kategori</label>
                <input
                  type="text"
                  value={bankCategory}
                  onChange={e => setBankCategory(e.target.value)}
                  className="w-full px-3 py-2.5 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-smooth"
                  placeholder="Mis: Motivasi, Tips, Edukasi"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-600 mb-1.5">Konten</label>
                <textarea
                  value={bankContent}
                  onChange={e => setBankContent(e.target.value)}
                  rows={5}
                  className="w-full px-3 py-2.5 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 resize-none transition-smooth"
                  placeholder="Tulis konten di sini..."
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-surface-100 flex justify-end gap-2">
              <button
                onClick={() => setShowBankEditor(false)}
                className="px-4 py-2 text-sm font-medium text-surface-500 hover:bg-surface-50 rounded-lg transition-smooth"
              >
                Batal
              </button>
              <button
                onClick={handleAddToBank}
                className="px-4 py-2 bg-primary-500 text-white text-sm font-medium rounded-lg hover:bg-primary-600 transition-smooth"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Buat Quote Card Tunggal dengan Live Preview */}
      {showQuoteModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => !quoteCardLoading && setShowQuoteModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl animate-fade-in my-8 overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-surface-100 flex items-center justify-between bg-surface-50/70">
              <div>
                <h3 className="text-base font-bold text-surface-900 flex items-center gap-2">
                  <span className="p-1 rounded bg-emerald-100 text-emerald-700">📸</span>
                  Buat Quote Card Baru (Twitter Style)
                </h3>
                <p className="text-xs text-surface-500 mt-0.5">Gambar 1080x1080 HD otomatis dicetak dengan tipografi presisi</p>
              </div>
              <button
                disabled={quoteCardLoading}
                onClick={() => setShowQuoteModal(false)}
                className="text-surface-400 hover:text-surface-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Kolom Kiri: Live Preview Kartu */}
              <div className="space-y-3">
                <span className="block text-xs font-bold text-surface-600">Pratinjau Langsung Kartu:</span>
                <QuoteCardPreview
                  quote={quoteInput || 'Tuliskan kutipan Anda...'}
                  authorName={settings.quote_author_name || 'Creator'}
                  authorHandle={settings.quote_author_handle || '@creator'}
                  avatarUrl={settings.quote_author_avatar || ''}
                  className="w-full"
                />
                <p className="text-[11px] text-surface-400 text-center">
                  *Nama & foto diambil dari menu <strong>Pengaturan</strong>
                </p>
              </div>

              {/* Kolom Kanan: Input & Kontrol */}
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-surface-700">Teks Kutipan / Quotes</label>
                    <button
                      type="button"
                      onClick={handleRandomQuoteIdea}
                      className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1"
                      title="Pilih contoh kutipan inspiratif acak"
                    >
                      🪄 Ide Kutipan Acak
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={quoteInput}
                    onChange={(e) => setQuoteInput(e.target.value)}
                    placeholder="Tuliskan kata mutiara, motivasi, atau renungan..."
                    className="w-full px-3 py-2.5 border border-surface-200 rounded-lg text-sm text-surface-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  <div className="flex justify-between text-[11px] text-surface-400 mt-1">
                    <span>Panjang: {quoteInput.length} karakter</span>
                    <span>Disarankan 50 - 160 karakter agar pas di kartu</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-surface-700">
                      Caption Pendukung (Storytelling Religius & Doa)
                    </label>
                    <button
                      type="button"
                      onClick={() => setQuoteCaption(generateTailoredCaption(quoteInput))}
                      className="text-[11px] text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1 hover:underline"
                      title="Susun ulang caption storytelling dan doa yang disesuaikan persis dengan kutipan ini"
                    >
                      ✨ Susun Sesuai Kutipan
                    </button>
                  </div>
                  <textarea
                    rows={6}
                    value={quoteCaption}
                    onChange={(e) => setQuoteCaption(e.target.value)}
                    placeholder="Caption Facebook pendukung..."
                    className="w-full px-3 py-2 border border-surface-200 rounded-lg text-xs text-surface-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 leading-relaxed font-sans"
                  />
                  <p className="text-[11px] text-surface-400 mt-1">
                    *Telah disesuaikan otomatis dengan 6 bagian: Hook, Empati, Refleksi, Ikhtiar Digital, Doa Penutup, dan CTA 'BISMILLAH, BANGKIT DAN LUNAS'.
                  </p>
                </div>


                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-surface-700 mb-1">Status Postingan</label>
                    <select
                      value={quoteStatus}
                      onChange={(e) => setQuoteStatus(e.target.value)}
                      className="w-full px-3 py-2 border border-surface-200 rounded-lg text-xs text-surface-700 bg-white"
                    >
                      <option value="scheduled">Terjadwal (Otomatis)</option>
                      <option value="draft">Draft (Review Dulu)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-surface-700 mb-1">Jam Tayang (Opsional)</label>
                    <input
                      type="datetime-local"
                      value={quoteScheduleTime}
                      onChange={(e) => setQuoteScheduleTime(e.target.value)}
                      className="w-full px-3 py-1.5 border border-surface-200 rounded-lg text-xs text-surface-700"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-surface-100 flex justify-end gap-2 bg-surface-50">
              <button
                disabled={quoteCardLoading}
                onClick={() => setShowQuoteModal(false)}
                className="px-4 py-2 text-sm font-medium text-surface-500 hover:bg-surface-200/60 rounded-lg transition-smooth"
              >
                Batal
              </button>
              <button
                disabled={quoteCardLoading}
                onClick={handleSaveQuoteCard}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-sm flex items-center gap-2 transition-smooth disabled:opacity-50"
              >
                {quoteCardLoading ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Mencetak Gambar...
                  </>
                ) : (
                  <>
                    <span>🎨</span>
                    Cetak & Simpan Quote Card
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 10 Konten Harian Batch Scheduler */}
      {showDaily10Modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => !daily10Loading && setShowDaily10Modal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl animate-fade-in my-8 overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-surface-100 flex items-center justify-between bg-amber-50/70">
              <div>
                <h3 className="text-base font-bold text-amber-950 flex items-center gap-2">
                  <span className="text-lg">🚀</span>
                  Paket Otomatis: 10 Konten Quote Card Harian
                </h3>
                <p className="text-xs text-amber-800 mt-0.5">
                  Sistem akan membuat 10 kartu kutipan bergambar dan membaginya ke 10 prime time Facebook hari ini
                </p>
              </div>
              <button
                disabled={daily10Loading}
                onClick={() => setShowDaily10Modal(false)}
                className="text-amber-700 hover:text-amber-900 p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between bg-surface-50 p-3.5 rounded-xl border border-surface-200">
                <span className="text-xs font-semibold text-surface-700">Target Hari Penayangan:</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      setForceTomorrow(false)
                      const res = await api.getDailySlots(false)
                      if (res.data) setDailySlots(res.data)
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      !forceTomorrow ? 'bg-amber-600 text-white' : 'bg-white text-surface-600 border border-surface-200'
                    }`}
                  >
                    Mulai Hari Ini (Sisa Jam)
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setForceTomorrow(true)
                      const res = await api.getDailySlots(true)
                      if (res.data) setDailySlots(res.data)
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      forceTomorrow ? 'bg-amber-600 text-white' : 'bg-white text-surface-600 border border-surface-200'
                    }`}
                  >
                    Besok Penuh (10 Slot)
                  </button>
                </div>
              </div>

              {/* Daftar 10 Slot Jadwal */}
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                {dailySlots.map((slot) => (
                  <div key={slot.index} className="flex items-start gap-3 p-3 bg-white rounded-xl border border-surface-200 hover:border-amber-300 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-center flex-shrink-0">
                      #{slot.index}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-surface-900 bg-surface-100 px-2 py-0.5 rounded">
                          ⏰ {slot.targetTime} WIB
                        </span>
                        <span className="text-xs font-semibold text-amber-800">
                          {slot.theme}
                        </span>
                      </div>
                      <p className="text-xs text-surface-600 mt-1 line-clamp-2 italic">
                        "{slot.defaultQuote}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-surface-100 flex justify-end gap-2 bg-surface-50">
              <button
                disabled={daily10Loading}
                onClick={() => setShowDaily10Modal(false)}
                className="px-4 py-2 text-sm font-medium text-surface-500 hover:bg-surface-200/60 rounded-lg transition-smooth"
              >
                Batal
              </button>
              <button
                disabled={daily10Loading}
                onClick={handleExecuteDaily10}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-sm font-bold rounded-lg shadow-md flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {daily10Loading ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Memproses 10 Konten Quote Card...
                  </>
                ) : (
                  <>
                    <span>⚡</span>
                    Buat & Jadwalkan 10 Konten Sekarang
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal Gambar HD (1080x1080) */}
      {selectedPreviewImage && (
        <div
          className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setSelectedPreviewImage(null)}
        >
          <div className="relative max-w-2xl w-full bg-white rounded-2xl p-4 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-surface-100">
              <span className="font-bold text-sm text-surface-800 flex items-center gap-2">
                📸 Pratinjau Quote Card HD (1080x1080)
              </span>
              <button
                onClick={() => setSelectedPreviewImage(null)}
                className="w-7 h-7 rounded-full bg-surface-100 hover:bg-surface-200 text-surface-700 flex items-center justify-center font-bold text-sm"
              >
                ✕
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-surface-200 flex items-center justify-center bg-black">
              <img
                src={selectedPreviewImage}
                alt="Quote Card Full"
                className="w-full h-auto max-h-[70vh] object-contain"
              />
            </div>
            <div className="mt-3 flex justify-end">
              <a
                href={selectedPreviewImage}
                download="quote_card.png"
                className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
              >
                ⬇ Unduh Gambar PNG
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

