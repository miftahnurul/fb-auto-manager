import { useState, useEffect } from 'react'
import api from '../services/api'

export default function Pengaturan() {
  const [settings, setSettings] = useState({
    facebook_connected: false,
    facebook_name: 'FB Auto Manager',
    default_schedule_enabled: true,
    default_schedule_time: '08:00',
    min_delay: 30,
    max_delay: 120,
    topic: 'Motivasi, Tips Produktivitas, Self Improvement',
    auto_mode: false,
    llm_api_key: '',
    autopilot_10_posts: true,
    daily_10_auto_time: '06:00',
  })
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)

  const loadSettings = async () => {
    try {
      const res = await api.getSettings()
      if (res.data) {
        setSettings(prev => ({ ...prev, ...res.data }))
      }
    } catch (err) {
      console.error('Gagal mengambil pengaturan:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSettings()
  }, [])

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const handleSave = async () => {
    try {
      await api.updateSettings(settings)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      alert('Gagal menyimpan pengaturan: ' + err.message)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white rounded-xl border border-surface-200">
        <div className="px-5 py-4 border-b border-surface-100">
          <h3 className="text-sm font-semibold text-surface-700">Integrasi Facebook</h3>
          <p className="text-xs text-surface-400 mt-0.5">Edisi portofolio publik</p>
        </div>
        <div className="p-5 text-sm leading-relaxed text-surface-600">
          Modul login browser, cookie, password, dan otomasi akun pribadi tidak disertakan dalam versi publik. Integrasi produksi harus memakai alur API resmi Meta yang disetujui.
        </div>
      </div>

      {/* Jadwal Default */}
      <div className="bg-white rounded-xl border border-surface-200">
        <div className="px-5 py-4 border-b border-surface-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-surface-700">Jadwal Default Posting</h3>
            <p className="text-xs text-surface-400 mt-0.5">
              {settings.default_schedule_enabled
                ? 'Jam dasar posting harian. Konten otomatis berikutnya akan diberi selisih 10–15 menit agar tidak bertabrakan.'
                : 'Dinonaktifkan. Anda dapat mengatur jadwal posting 100% secara manual per konten.'}
            </p>
          </div>
          {/* Toggle Aktif / Nonaktif */}
          <div className="flex items-center gap-2 pl-3">
            <span className="text-xs text-surface-500 font-medium">
              {settings.default_schedule_enabled ? 'Aktif' : 'Nonaktif'}
            </span>
            <button
              type="button"
              onClick={() => handleChange('default_schedule_enabled', !settings.default_schedule_enabled)}
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                settings.default_schedule_enabled ? 'bg-primary-500' : 'bg-surface-300'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                  settings.default_schedule_enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
        <div className="p-5">
          {settings.default_schedule_enabled ? (
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <input
                type="time"
                value={settings.default_schedule_time || '08:00'}
                onChange={e => handleChange('default_schedule_time', e.target.value)}
                className="px-3 py-2 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-smooth"
              />
              <span className="text-xs text-surface-500">
                Waktu mulai penayangan konten harian pertama (WIB)
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 p-3.5 bg-surface-50 border border-surface-200 rounded-lg text-xs text-surface-600 leading-relaxed">
              <svg className="w-4 h-4 text-surface-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>
                Jadwal default dinonaktifkan. Semua konten baru akan masuk sebagai <strong>Draft</strong> tanpa jadwal otomatis, dan Anda dapat menentukan tanggal & jam tayang secara bebas melalui tombol <strong>Edit</strong> di halaman Konten.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Jeda Acak */}
      <div className="bg-white rounded-xl border border-surface-200">
        <div className="px-5 py-4 border-b border-surface-100">
          <h3 className="text-sm font-semibold text-surface-700">Jeda Acak (Random Delay)</h3>
          <p className="text-xs text-surface-400 mt-0.5">Jeda antar aksi terjadwal pada adaptor integrasi resmi</p>
        </div>
        <div className="p-5 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1.5">Minimum (detik)</label>
            <input
              type="number"
              value={settings.min_delay || 30}
              onChange={e => handleChange('min_delay', parseInt(e.target.value) || 0)}
              min="10"
              className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-smooth"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1.5">Maksimum (detik)</label>
            <input
              type="number"
              value={settings.max_delay || 120}
              onChange={e => handleChange('max_delay', parseInt(e.target.value) || 0)}
              min="30"
              className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-smooth"
            />
          </div>
        </div>
      </div>

      {/* Topik/Niche */}
      <div className="bg-white rounded-xl border border-surface-200">
        <div className="px-5 py-4 border-b border-surface-100">
          <h3 className="text-sm font-semibold text-surface-700">Topik / Niche Konten AI</h3>
          <p className="text-xs text-surface-400 mt-0.5">Tema utama yang menjadi acuan AI dalam membuat caption</p>
        </div>
        <div className="p-5">
          <textarea
            value={settings.topic || ''}
            onChange={e => handleChange('topic', e.target.value)}
            rows={3}
            className="w-full px-3 py-2.5 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 resize-none transition-smooth"
            placeholder="Mis: Motivasi, Tips Produktivitas, Bisnis Digital"
          />
        </div>
      </div>

      {/* Mode Auto */}
      <div className="bg-white rounded-xl border border-surface-200">
        <div className="px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-surface-700">Mode Auto Jadwal Konten</h3>
            <p className="text-xs text-surface-400 mt-0.5">Konten yang digenerate AI langsung masuk status 'Terjadwal' dengan selisih 10–15 menit dari jadwal sebelumnya</p>
          </div>
          <button
            onClick={() => handleChange('auto_mode', !settings.auto_mode)}
            className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
              settings.auto_mode ? 'bg-primary-500' : 'bg-surface-300'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                settings.auto_mode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Profil Branding Quote Card (Format Tweet/X) */}
      <div className="bg-white rounded-xl border border-surface-200 overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-surface-100 bg-surface-50/60">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-surface-800 flex items-center gap-2">
                <span className="p-1 rounded-md bg-primary-100 text-primary-700">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </span>
                Branding Gambar Quote Card (Twitter Style)
              </h3>
              <p className="text-xs text-surface-500 mt-0.5">
                Konfigurasi foto profil, nama, dan handle yang akan otomatis dicetak ke dalam gambar kartu kutipan
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-surface-600 mb-1.5">Foto Profil / Avatar Kartu</label>
              <div className="flex items-center gap-4">
                {settings.quote_author_avatar ? (
                  <img
                    src={settings.quote_author_avatar}
                    alt="Avatar"
                    className="w-16 h-16 rounded-full object-cover border-2 border-primary-200 shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-primary-600 to-indigo-600 flex items-center justify-center text-white font-bold text-2xl shadow-sm">
                    {(settings.quote_author_name || 'C')[0].toUpperCase()}
                  </div>
                )}
                <div>
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-1.5 bg-surface-100 hover:bg-surface-200 text-surface-700 text-xs font-medium rounded-lg border border-surface-200 transition-colors">
                    <svg className="w-4 h-4 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    Ganti Foto
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = async (ev) => {
                          const dataUrl = ev.target?.result;
                          try {
                            const res = await api.uploadAvatar({ dataUrl });
                            if (res.data) {
                              handleChange('quote_author_avatar', res.data.avatar_url);
                            }
                          } catch (err) {
                            alert('Gagal mengunggah foto: ' + err.message);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  <p className="text-[11px] text-surface-400 mt-1">Disarankan foto persegi, otomatis dipotong bulat</p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-600 mb-1">Nama Penulis di Kartu</label>
              <input
                type="text"
                value={settings.quote_author_name || 'Creator'}
                onChange={(e) => handleChange('quote_author_name', e.target.value)}
                placeholder="Contoh: Creator"
                className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-surface-600 mb-1">Handle / Username Twitter/X</label>
              <input
                type="text"
                value={settings.quote_author_handle || '@creator'}
                onChange={(e) => handleChange('quote_author_handle', e.target.value)}
                placeholder="Contoh: @creator"
                className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400"
              />
            </div>

            <div className="pt-2 space-y-2">
              <div className="p-3.5 bg-amber-50/70 rounded-xl border border-amber-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <span>🚀</span>
                      <span>Autopilot 10 Post/Hari</span>
                    </h4>
                    <p className="text-[11px] text-amber-700 mt-0.5">
                      Otomatis membuat 10 Quote Card foto & menyusun jadwal tayang sepanjang hari
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleChange('autopilot_10_posts', !settings.autopilot_10_posts)}
                    className={`relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0 ${
                      settings.autopilot_10_posts ? 'bg-amber-600' : 'bg-surface-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                        settings.autopilot_10_posts ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {settings.autopilot_10_posts && (
                  <div className="pt-2 border-t border-amber-200/60 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <label className="text-xs font-medium text-amber-900">
                        Jam Pembuatan Konten Setiap Pagi:
                      </label>
                      <input
                        type="time"
                        value={settings.daily_10_auto_time || '06:00'}
                        onChange={(e) => handleChange('daily_10_auto_time', e.target.value)}
                        className="px-2.5 py-1.5 border border-amber-300 rounded-lg text-xs font-bold text-amber-900 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-sm"
                      />
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      💡 Setiap jam <strong>{settings.daily_10_auto_time || '06:00'} WIB</strong>, sistem akan otomatis merender 10 Quote Card foto dan mengantrekan jam tayang (07:15 - 22:00 WIB). Adaptor integrasi resmi dapat menerbitkannya sesuai jadwal.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-surface-500 mb-2">Pratinjau Miniatur Kartu:</span>
            <div className="bg-surface-100 p-4 rounded-xl border border-surface-200 flex items-center justify-center">
              <div className="w-full bg-white rounded-xl p-5 shadow-sm border border-surface-200 space-y-3 pointer-events-none select-none">
                <div className="flex items-center gap-3">
                  {settings.quote_author_avatar ? (
                    <img
                      src={settings.quote_author_avatar}
                      alt="Avatar"
                      className="w-10 h-10 rounded-full object-cover border border-surface-200"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary-600 text-white font-bold text-sm flex items-center justify-center">
                      {(settings.quote_author_name || 'C')[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="font-bold text-sm text-surface-900">{settings.quote_author_name || 'Creator'}</div>
                    <div className="text-xs text-surface-500">{settings.quote_author_handle || '@creator'}</div>
                  </div>
                </div>
                <div className="font-bold text-sm text-surface-900 leading-snug">
                  Jangan mudah menilai orang yang memiliki hutang. Kita mungkin tahu nominalnya, tapi kita tidak pernah tahu seberapa berat usahanya untuk melunasi.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="text-sm text-emerald-600 font-medium animate-fade-in">✓ Pengaturan tersimpan</span>
        )}
        <button
          onClick={handleSave}
          className="px-6 py-2.5 bg-primary-500 text-white text-sm font-medium rounded-lg hover:bg-primary-600 transition-smooth"
        >
          Simpan Pengaturan
        </button>
      </div>
    </div>
  )
}
