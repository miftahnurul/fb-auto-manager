import React, { useRef, useEffect } from 'react'

/**
 * Komponen Pratinjau & Renderer Kartu Kutipan (Quote Card) Mirip Tweet/X
 */
export default function QuoteCardPreview({
  quote = 'Tuliskan kutipan inspiratif Anda di sini...',
  authorName = 'Creator',
  authorHandle = '@creator',
  avatarUrl = '',
  className = '',
  onExportCanvas = null,
}) {
  const canvasRef = useRef(null)

  // Fungsi helper render ke HTML5 Canvas 1080x1080 HD
  const renderToCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const ctx = canvas.getContext('2d')
    const size = 1080
    canvas.width = size
    canvas.height = size

    // 1. Background Putih Bersih
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, size, size)

    // 2. Gambar Avatar Bulat
    const avatarSize = 110
    const avatarX = 90
    const avatarY = 100

    const drawHeaderAndText = (imgElement = null) => {
      ctx.save()
      ctx.beginPath()
      ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2)
      ctx.closePath()
      ctx.clip()

      if (imgElement) {
        ctx.drawImage(imgElement, avatarX, avatarY, avatarSize, avatarSize)
      } else {
        // Fallback gradient avatar dengan inisial
        const grad = ctx.createLinearGradient(avatarX, avatarY, avatarX + avatarSize, avatarY + avatarSize)
        grad.addColorStop(0, '#3b82f6')
        grad.addColorStop(1, '#1d4ed8')
        ctx.fillStyle = grad
        ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize)

        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 50px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        const initial = (authorName.trim()[0] || 'B').toUpperCase()
        ctx.fillText(initial, avatarX + avatarSize / 2, avatarY + avatarSize / 2 + 3)
      }
      ctx.restore()

      // Border halus di sekitar avatar
      ctx.beginPath()
      ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(0,0,0,0.08)'
      ctx.lineWidth = 2
      ctx.stroke()

      // 3. Nama Lengkap (Bold Hitam)
      const textX = avatarX + avatarSize + 26
      ctx.fillStyle = '#0f1419'
      ctx.font = 'bold 38px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(authorName || 'Creator', textX, avatarY + 48)

      // 4. Username / Handle (Abu-abu)
      ctx.fillStyle = '#536471'
      ctx.font = '400 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      ctx.fillText(authorHandle || '@creator', textX, avatarY + 92)

      // 5. Teks Kutipan (Besar, Bold, Word-wrap)
      const contentY = avatarY + avatarSize + 70
      const contentWidth = size - 180 // padding 90px kanan kiri

      // Ukuran font adaptif
      const textLen = (quote || '').length
      let fontSize = 48
      let lineHeight = 66
      if (textLen < 70) {
        fontSize = 54
        lineHeight = 74
      } else if (textLen > 150) {
        fontSize = 40
        lineHeight = 56
      } else if (textLen > 110) {
        fontSize = 44
        lineHeight = 62
      }

      ctx.fillStyle = '#0f1419'
      ctx.font = `bold ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`

      // Word wrapping helper
      const words = (quote || '').split(' ')
      let line = ''
      let currentY = contentY

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' '
        const metrics = ctx.measureText(testLine)
        const testWidth = metrics.width
        if (testWidth > contentWidth && n > 0) {
          ctx.fillText(line.trim(), 90, currentY)
          line = words[n] + ' '
          currentY += lineHeight
        } else {
          line = testLine
        }
      }
      ctx.fillText(line.trim(), 90, currentY)
    }

    const targetAvatar = avatarUrl || '/uploads/avatars/profile.png'
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => drawHeaderAndText(img)
    img.onerror = () => {
      if (targetAvatar !== '/uploads/avatars/profile.png') {
        const fbImg = new Image()
        fbImg.crossOrigin = 'anonymous'
        fbImg.onload = () => drawHeaderAndText(fbImg)
        fbImg.onerror = () => drawHeaderAndText(null)
        fbImg.src = '/uploads/avatars/profile.png'
      } else {
        drawHeaderAndText(null)
      }
    }
    img.src = targetAvatar
  }

  useEffect(() => {
    renderToCanvas()
  }, [quote, authorName, authorHandle, avatarUrl])

  const effectiveAvatar = avatarUrl || '/uploads/avatars/profile.png'

  return (
    <div className={`relative bg-white rounded-2xl border border-surface-200 shadow-md p-6 sm:p-8 flex flex-col justify-start max-w-xl mx-auto transition-all ${className}`}>
      {/* Hidden HD Canvas untuk Export */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Header Profile: Avatar + Nama + Handle */}
      <div className="flex items-center gap-4 mb-6">
        <img
          src={effectiveAvatar}
          alt={authorName}
          onError={(e) => {
            if (!e.target.src.endsWith('/uploads/avatars/profile.png')) {
              e.target.src = '/uploads/avatars/profile.png'
            }
          }}
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border border-surface-200 shadow-sm flex-shrink-0"
        />
        <div className="flex flex-col">
          <span className="font-bold text-lg sm:text-xl text-surface-900 leading-tight">
            {authorName || 'Creator'}
          </span>
          <span className="text-sm sm:text-base text-surface-500 font-normal">
            {authorHandle || '@creator'}
          </span>
        </div>
      </div>

      {/* Body: Kutipan Teks Tebal */}
      <div className="text-surface-900 font-bold text-xl sm:text-2xl leading-relaxed sm:leading-snug tracking-tight whitespace-pre-wrap select-text">
        {quote}
      </div>

      {/* Watermark / Badge kecil */}
      <div className="mt-8 pt-4 border-t border-surface-100 flex items-center justify-between text-xs text-surface-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          Quote Card • 1080 x 1080 HD
        </span>
        <span>Facebook Feed Optimized</span>
      </div>
    </div>
  )
}
