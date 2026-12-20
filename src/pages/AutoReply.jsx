import { useState, useEffect } from 'react'
import api from '../services/api'

export default function AutoReply() {
  const [settings, setSettings] = useState({
    template_text: '',
    is_active: true,
    trigger_after_post: true,
    interval_check_enabled: false,
  })
  const [repliedUsers, setRepliedUsers] = useState([])
  const [isEditing, setIsEditing] = useState(false)
  const [editTemplate, setEditTemplate] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Playwright trigger state
  const [isCheckingMessages, setIsCheckingMessages] = useState(false)

  // Test simulation state for Rule F4
  const [testSenderId, setTestSenderId] = useState('user_test_101')
  const [testSenderName, setTestSenderName] = useState('Rian Pratama')
  const [isSimulating, setIsSimulating] = useState(false)
  const [simulationResult, setSimulationResult] = useState(null)

  const loadData = async () => {
    try {
      const [replyRes, usersRes] = await Promise.all([
        api.getReplySettings(),
        api.getRepliedUsers(),
      ])
      if (replyRes.data) {
        setSettings(replyRes.data)
        setEditTemplate(replyRes.data.template_text)
      }
      if (usersRes.data) {
        setRepliedUsers(usersRes.data)
      }
    } catch (err) {
      console.error('Gagal mengambil data Auto Reply:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleToggle = async () => {
    try {
      const newStatus = !settings.is_active
      setSettings(prev => ({ ...prev, is_active: newStatus }))
      await api.updateReplySettings({ is_active: newStatus })
    } catch (err) {
      alert('Gagal mengubah status auto reply: ' + err.message)
      setSettings(prev => ({ ...prev, is_active: !prev.is_active }))
    }
  }

  const handleToggleTriggerAfterPost = async () => {
    try {
      const newVal = !settings.trigger_after_post
      setSettings(prev => ({ ...prev, trigger_after_post: newVal }))
      await api.updateReplySettings({ trigger_after_post: newVal })
    } catch (err) {
      alert('Gagal mengubah opsi pemicu: ' + err.message)
      setSettings(prev => ({ ...prev, trigger_after_post: !prev.trigger_after_post }))
    }
  }

  const handleToggleIntervalCheck = async () => {
    try {
      const newVal = !settings.interval_check_enabled
      setSettings(prev => ({ ...prev, interval_check_enabled: newVal }))
      await api.updateReplySettings({ interval_check_enabled: newVal })
    } catch (err) {
      alert('Gagal mengubah opsi interval 5 menit: ' + err.message)
      setSettings(prev => ({ ...prev, interval_check_enabled: !prev.interval_check_enabled }))
    }
  }

  const handleSaveTemplate = async () => {
    setSaving(true)
    try {
      const res = await api.updateReplySettings({ template_text: editTemplate })
      if (res.data) setSettings(res.data)
      setIsEditing(false)
    } catch (err) {
      alert('Gagal menyimpan template: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleTriggerPlaywrightReply = async () => {
    setIsCheckingMessages(true)
    try {
      const res = await api.triggerAutoReply()
      if (res.data) {
        const d = res.data
        if (d.error) {
          alert(`Pemberitahuan: ${d.error}`)
        } else {
          alert(`Selesai memindai pesan Facebook!\n\n${d.message || `Dibalas: ${d.repliedCount}, Dilewati (Rule F4): ${d.skippedCount}`}`)
        }
      }
      await loadData()
    } catch (err) {
      alert('Gagal menjalankan auto reply: ' + err.message)
    } finally {
      setIsCheckingMessages(false)
    }
  }

  const handleSimulateRuleF4 = async () => {
    if (!testSenderId.trim()) return
    setIsSimulating(true)
    setSimulationResult(null)
    try {
      const res = await api.simulateReply({
        sender_id: testSenderId.trim(),
        sender_name: testSenderName.trim() || 'User Uji Coba'
      })
      setSimulationResult({
        success: true,
        message: res.message || 'Pesan berhasil dibalas!'
      })
      await loadData()
    } catch (err) {
      setSimulationResult({
        success: false,
        message: err.message
      })
    } finally {
      setIsSimulating(false)
    }
  }

  const handleDeleteRepliedUser = async (id) => {
    if (!confirm('Hapus riwayat pengirim ini? Pengirim akan bisa dibalas kembali.')) return
    try {
      await api.deleteRepliedUser(id)
      setRepliedUsers(repliedUsers.filter(u => u.id !== id))
    } catch (err) {
      alert('Gagal menghapus riwayat pengirim: ' + err.message)
    }
  }

  const handleClearAllRepliedUsers = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus SEMUA data riwayat balasan? Semua pengirim sebelumnya akan dapat dibalas kembali.')) return
    try {
      await api.clearRepliedUsers()
      setRepliedUsers([])
    } catch (err) {
      alert('Gagal menghapus riwayat: ' + err.message)
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      {/* Template Balasan & Control */}
      <div className="bg-white rounded-xl border border-surface-200">
        <div className="px-5 py-4 border-b border-surface-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-surface-700">Template Balasan Tetap (Fitur F3)</h3>
            <p className="text-xs text-surface-400 mt-0.5">Template balasan untuk integrasi API resmi yang disetujui</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Playwright Check Button */}
            <button
              onClick={handleTriggerPlaywrightReply}
              disabled={isCheckingMessages || !settings.is_active}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-smooth ${
                isCheckingMessages
                  ? 'bg-primary-100 text-primary-700 cursor-not-allowed'
                  : settings.is_active
                  ? 'bg-primary-500 text-white hover:bg-primary-600'
                  : 'bg-surface-100 text-surface-400 cursor-not-allowed'
              }`}
              title="Adaptor integrasi dinonaktifkan pada edisi publik"
            >
              {isCheckingMessages ? (
                <>
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Memindai Pesan FB...
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Periksa & Balas Pesan Sekarang
                </>
              )}
            </button>

            {/* Toggle */}
            <div className="flex items-center gap-2 pl-2 border-l border-surface-200">
              <span className="text-xs text-surface-500">{settings.is_active ? 'Aktif' : 'Nonaktif'}</span>
              <button
                onClick={handleToggle}
                className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                  settings.is_active ? 'bg-primary-500' : 'bg-surface-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                    settings.is_active ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="p-5">
          {isEditing ? (
            <div className="space-y-3">
              <textarea
                value={editTemplate}
                onChange={e => setEditTemplate(e.target.value)}
                rows={4}
                className="w-full px-3 py-2.5 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 resize-none transition-smooth"
                placeholder="Tulis template balasan..."
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => { setIsEditing(false); setEditTemplate(settings.template_text) }}
                  className="px-4 py-2 text-sm font-medium text-surface-500 hover:bg-surface-50 rounded-lg transition-smooth"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveTemplate}
                  disabled={saving}
                  className="px-4 py-2 bg-primary-500 text-white text-sm font-medium rounded-lg hover:bg-primary-600 transition-smooth"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 bg-surface-50 rounded-lg px-4 py-3 border border-surface-100">
                <p className="text-sm text-surface-700 leading-relaxed">
                  {settings.template_text || 'Belum ada template balasan.'}
                </p>
              </div>
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 rounded-lg text-surface-400 hover:bg-blue-50 hover:text-blue-500 transition-smooth flex-shrink-0"
                title="Edit template"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Pengaturan Pemicu & Jadwal Auto Reply */}
      <div className="bg-white rounded-xl border border-surface-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-surface-800">Opsi Pemicu Auto Reply (Trigger Mode)</h3>
            <p className="text-xs text-surface-400 mt-0.5">Atur pemicu balasan pada integrasi API resmi yang disetujui</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-surface-100 text-surface-600 font-medium">
            Pengaturan Fleksibel
          </span>
        </div>

        <div className="p-5 divide-y divide-surface-100">
          {/* Opsi 1: Otomatis Setelah Memposting Konten */}
          <div className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-surface-700">1. Cek & Balas Setelah Selesai Posting Konten</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                  Sangat Direkomendasikan
                </span>
              </div>
              <p className="text-xs text-surface-500 mt-1 leading-relaxed">
                Pada integrasi produksi resmi, balasan dapat dipicu setelah konten diterbitkan melalui API yang disetujui.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 pt-0.5">
              <span className="text-xs text-surface-500">{settings.trigger_after_post ? 'Aktif' : 'Nonaktif'}</span>
              <button
                onClick={handleToggleTriggerAfterPost}
                className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                  settings.trigger_after_post ? 'bg-primary-500' : 'bg-surface-300'
                }`}
                title="Aktifkan/nonaktifkan auto reply setelah postingan terbit"
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                    settings.trigger_after_post ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Opsi 2: Pemeriksaan Rutin Berkala Setiap 5 Menit */}
          <div className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-surface-700">2. Pemeriksaan Rutin Berkala (Setiap 5 Menit)</span>
                {!settings.interval_check_enabled && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-100 text-surface-600 border border-surface-200 font-medium">
                    Nonaktif
                  </span>
                )}
              </div>
              <p className="text-xs text-surface-500 mt-1 leading-relaxed">
                Integrasi produksi resmi dapat memeriksa pesan baru secara berkala melalui API yang disetujui. <strong>Dapat dinonaktifkan</strong> agar pemeriksaan tidak berjalan berulang kali dan hanya aktif saat ada konten yang diposting.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 pt-0.5">
              <span className="text-xs text-surface-500">{settings.interval_check_enabled ? 'Aktif' : 'Nonaktif'}</span>
              <button
                onClick={handleToggleIntervalCheck}
                className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                  settings.interval_check_enabled ? 'bg-primary-500' : 'bg-surface-300'
                }`}
                title="Aktifkan/nonaktifkan pemeriksaan rutin setiap 5 menit"
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                    settings.interval_check_enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Info Box Rule F4 */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-4 flex items-start gap-3">
        <svg className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <p className="text-sm font-medium text-blue-700">Aturan Balasan (Rule F4: Limit 1 Balasan per Akun Pengirim)</p>
          <p className="text-xs text-blue-600 mt-0.5">
            Setiap pengirim hanya akan dibalas <strong>tepat 1 kali</strong>. Modul Playwright mengecek tabel <code className="bg-blue-100 px-1 py-0.5 rounded font-mono">replied_users</code> sebelum mengetik balasan. Jika pengirim sudah pernah dibalas sebelumnya, percakapan langsung dilewati.
          </p>
        </div>
      </div>

      {/* Simulator Uji Coba Aturan F4 */}
      <div className="bg-white rounded-xl border border-surface-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="text-sm font-semibold text-surface-800">Uji Coba Validasi Aturan F4 (Simulator)</h4>
            <p className="text-xs text-surface-400">Verifikasi bahwa pengirim yang sama tidak dapat dibalas lebih dari 1 kali</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1">ID Pengirim</label>
            <input
              type="text"
              value={testSenderId}
              onChange={e => setTestSenderId(e.target.value)}
              className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 font-mono"
              placeholder="Contoh: user_001"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1">Nama Pengirim</label>
            <input
              type="text"
              value={testSenderName}
              onChange={e => setTestSenderName(e.target.value)}
              className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400"
              placeholder="Contoh: Rian Pratama"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleSimulateRuleF4}
              disabled={isSimulating || !settings.is_active}
              className="w-full py-2 bg-surface-800 text-white rounded-lg text-sm font-medium hover:bg-surface-900 transition-smooth disabled:opacity-50"
            >
              {isSimulating ? 'Memvalidasi...' : 'Uji Kirim Balasan'}
            </button>
          </div>
        </div>

        {simulationResult && (
          <div className={`mt-3 p-3 rounded-lg text-xs font-medium animate-fade-in ${
            simulationResult.success
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-amber-50 text-amber-800 border border-amber-200'
          }`}>
            {simulationResult.success ? '✓ ' : '⚠️ '}
            {simulationResult.message}
          </div>
        )}
      </div>

      {/* Daftar Pengirim yang Sudah Dibalas */}
      <div className="bg-white rounded-xl border border-surface-200">
        <div className="px-5 py-4 border-b border-surface-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-surface-700">Daftar Pengirim yang Sudah Dibalas</h3>
            <p className="text-xs text-surface-400 mt-0.5">{repliedUsers.length} pengirim tersimpan di database</p>
          </div>
          <div className="flex items-center gap-3">
            {repliedUsers.length > 0 && (
              <button
                onClick={handleClearAllRepliedUsers}
                className="text-xs text-red-500 hover:text-red-600 font-medium hover:underline"
              >
                Hapus Semua Riwayat
              </button>
            )}
            <button
              onClick={loadData}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="divide-y divide-surface-100">
          {repliedUsers.map((user) => (
            <div key={user.id} className="px-5 py-3 flex items-center gap-3 hover:bg-surface-50 transition-smooth">
              <div className="w-9 h-9 rounded-full bg-primary-50 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-primary-600">
                  {(user.sender_name || 'U').charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-surface-700">{user.sender_name || 'Pengguna'}</p>
                <p className="text-xs text-surface-400 font-mono">ID: {user.sender_id}</p>
              </div>
              <div className="text-right flex items-center gap-3">
                <div>
                  <p className="text-xs text-surface-400">{formatDate(user.replied_at)}</p>
                  <span className="text-xs text-emerald-500 font-medium">✓ Dibalas 1x</span>
                </div>
                <button
                  onClick={() => handleDeleteRepliedUser(user.id)}
                  className="p-1.5 text-surface-400 hover:text-red-500 hover:bg-red-50 rounded transition-smooth"
                  title="Hapus riwayat pengirim (agar dapat dibalas lagi)"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        {repliedUsers.length === 0 && !loading && (
          <div className="text-center py-12">
            <svg className="w-12 h-12 text-surface-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-sm text-surface-400">Belum ada pengirim yang dibalas</p>
          </div>
        )}
      </div>
    </div>
  )
}
