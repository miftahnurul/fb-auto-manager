import { useState, useEffect } from 'react'
import api from '../services/api'

export default function Dashboard() {
  const [botRunning, setBotRunning] = useState(false)
  const [botLoading, setBotLoading] = useState(false)
  const [botDetails, setBotDetails] = useState(null)
  const [stats, setStats] = useState({
    posts_today: 0,
    replies_today: 0,
    total_posts: 0,
    total_replies: 0,
    success_rate: 100,
  })
  const [settings, setSettings] = useState({
    facebook_connected: false,
    facebook_name: 'Tidak terhubung',
  })
  const [recentLogs, setRecentLogs] = useState([])
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      const [statsRes, settingsRes, botRes, logsRes, replyRes] = await Promise.all([
        api.getStats().catch(() => ({ data: stats })),
        api.getSettings().catch(() => ({ data: settings })),
        api.getBotStatus().catch(() => ({ data: { isRunning: false } })),
        api.getLogs().catch(() => ({ data: [] })),
        api.getReplySettings().catch(() => ({ data: null })),
      ])

      if (statsRes.data) setStats(statsRes.data)
      if (settingsRes.data) setSettings(settingsRes.data)
      if (botRes.data) {
        setBotRunning(botRes.data.isRunning)
        setBotDetails({
          ...botRes.data,
          replySettings: botRes.data.replySettings || replyRes?.data || null
        })
      }
      if (logsRes.data) setRecentLogs(logsRes.data.slice(0, 5))
    } catch (err) {
      console.error('Gagal memuat data dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    const interval = setInterval(loadData, 10000)
    return () => clearInterval(interval)
  }, [])

  const toggleBot = async () => {
    setBotLoading(true)
    try {
      if (botRunning) {
        await api.stopBot()
        setBotRunning(false)
      } else {
        await api.startBot()
        setBotRunning(true)
      }
      await loadData()
    } catch (err) {
      alert('Gagal mengubah status bot: ' + err.message)
    } finally {
      setBotLoading(false)
    }
  }

  const getReplyModeText = () => {
    const rs = botDetails?.replySettings
    if (!rs || !rs.is_active) {
      return 'Nonaktif'
    }
    if (rs.trigger_after_post && rs.interval_check_enabled) {
      return 'Setelah post & 5 mnt'
    }
    if (rs.trigger_after_post) {
      return 'Setelah post'
    }
    if (rs.interval_check_enabled) {
      return 'Tiap 5 mnt'
    }
    return 'Manual'
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    const date = new Date(dateStr)
    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      {/* Status & Bot Control */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Connection Status */}
        <div className="bg-white rounded-xl border border-surface-200 p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-surface-500">Status Akun</span>
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
              settings.facebook_connected
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-red-50 text-red-600'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${
                settings.facebook_connected ? 'bg-emerald-500 animate-pulse-dot' : 'bg-red-500'
              }`} />
              {settings.facebook_connected ? 'Terhubung' : 'Terputus'}
            </div>
          </div>
          <p className="text-lg font-semibold text-surface-800">
            {settings.facebook_connected ? settings.facebook_name : 'Belum Login'}
          </p>
          <p className="text-xs text-surface-400 mt-1">Akun Facebook yang dikelola</p>
        </div>

        {/* Bot Control */}
        <div className="bg-white rounded-xl border border-surface-200 p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-surface-500">Kontrol Bot</span>
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
              botRunning
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-surface-100 text-surface-500'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${
                botRunning ? 'bg-emerald-500 animate-pulse-dot' : 'bg-surface-400'
              }`} />
              {botRunning ? 'Berjalan' : 'Berhenti'}
            </div>
          </div>
          <button
            onClick={toggleBot}
            disabled={botLoading}
            className={`w-full py-2.5 rounded-lg text-sm font-medium transition-smooth ${
              botRunning
                ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                : 'bg-primary-500 text-white hover:bg-primary-600'
            }`}
          >
            {botLoading ? 'Memproses...' : botRunning ? '⏹ Hentikan Bot' : '▶ Jalankan Bot'}
          </button>
          {settings.autopilot_10_posts && (
            <div className="mt-2.5 px-2.5 py-1.5 bg-amber-50 rounded-lg border border-amber-200/70 flex items-center justify-between text-[11px] text-amber-900 font-medium">
              <span className="flex items-center gap-1">
                <span>🚀</span>
                <span>Auto Pilot 10 Konten:</span>
              </span>
              <span className="font-bold text-amber-800 bg-white px-1.5 py-0.5 rounded border border-amber-200">
                Pagi {settings.daily_10_auto_time || '06:00'} WIB
              </span>
            </div>
          )}
          {botRunning ? (
            <div className="mt-2 text-[11px] text-surface-400 flex items-center justify-between">
              <span title="Bot mengecek antrean konten terjadwal">Post: Sesuai Jadwal</span>
              <span>•</span>
              <span title="Mode pemicu balasan pesan masuk">{`Reply: ${getReplyModeText()}`}</span>
            </div>
          ) : (
            <div className="mt-2 text-[11px] text-surface-400 text-center">
              Mode: Sesuai Jadwal • Reply: {getReplyModeText()}
            </div>
          )}
        </div>

        {/* Success Rate */}
        <div className="bg-white rounded-xl border border-surface-200 p-5 card-hover">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-surface-500">Tingkat Keberhasilan</span>
          </div>
          <div className="flex items-end gap-2">
            <p className="text-3xl font-bold text-surface-800">{stats.success_rate}%</p>
            <p className="text-xs text-surface-400 mb-1">sukses</p>
          </div>
          <div className="mt-3 h-2 bg-surface-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${stats.success_rate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Post Hari Ini"
          value={stats.posts_today}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
          }
          color="blue"
        />
        <StatCard
          label="Balasan Hari Ini"
          value={stats.replies_today}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          }
          color="purple"
        />
        <StatCard
          label="Total Post"
          value={stats.total_posts}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
          }
          color="amber"
        />
        <StatCard
          label="Total Balasan"
          value={stats.total_replies}
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
            </svg>
          }
          color="emerald"
        />
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-surface-200">
        <div className="px-5 py-4 border-b border-surface-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-surface-700">Aktivitas Terbaru</h3>
          <button
            onClick={loadData}
            className="text-xs text-primary-600 hover:text-primary-700 font-medium"
          >
            Refresh
          </button>
        </div>
        <div className="divide-y divide-surface-100">
          {recentLogs.length > 0 ? (
            recentLogs.map((log) => (
              <div key={log.id} className="px-5 py-3 flex items-center gap-3 hover:bg-surface-50 transition-smooth">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  log.type === 'post' ? 'bg-blue-50' : 'bg-purple-50'
                }`}>
                  {log.type === 'post' ? (
                    <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                    </svg>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-surface-700 truncate">{log.message}</p>
                  <p className="text-xs text-surface-400">{formatDate(log.created_at)}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  log.status === 'sukses'
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-red-50 text-red-600'
                }`}>
                  {log.status}
                </span>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-xs text-surface-400">
              Belum ada aktivitas tercatat
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-500',
    purple: 'bg-purple-50 text-purple-500',
    amber: 'bg-amber-50 text-amber-500',
    emerald: 'bg-emerald-50 text-emerald-500',
  }

  return (
    <div className="bg-white rounded-xl border border-surface-200 p-5 card-hover">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colors[color]}`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-surface-800">{value}</p>
      <p className="text-xs text-surface-400 mt-1">{label}</p>
    </div>
  )
}
