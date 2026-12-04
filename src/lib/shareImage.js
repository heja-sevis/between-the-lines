// Draws a 1080×1350 result card (Instagram portrait size) on a canvas.
import { typeStyle } from './types.js'
const C = {
  cream: '#F5EFC6', rose: '#F9D8E1', cerulean: '#A5BCD6', misty: '#ABBDCE',
  cherry: '#4C0220', sceptre: '#4D0E12', soil: '#4A2E27', java: '#231815',
}
const SERIF = 'Fraunces, Georgia, serif'
const SANS = '"DM Sans", system-ui, sans-serif'

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrap(ctx, text, maxWidth) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else line = test
  }
  if (line) lines.push(line)
  return lines
}

function blob(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'rgba(245,239,198,0)')
  ctx.globalAlpha = alpha
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
  ctx.globalAlpha = 1
}

export async function drawResultImage(result, host = window.location.host) {
  try {
    await Promise.all([
      document.fonts.load(`700 200px ${SERIF}`),
      document.fonts.load(`600 40px ${SERIF}`),
      document.fonts.load(`400 30px ${SANS}`),
      document.fonts.load(`700 30px ${SANS}`),
    ])
  } catch { /* fall back to system fonts */ }

  const W = 1080, H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  // Background
  ctx.fillStyle = C.cream
  ctx.fillRect(0, 0, W, H)
  blob(ctx, 120, 120, 520, C.rose, 0.9)
  blob(ctx, 1000, 420, 480, C.cerulean, 0.7)
  blob(ctx, 200, 1250, 420, C.misty, 0.6)

  // Header
  ctx.fillStyle = C.sceptre
  ctx.beginPath(); ctx.arc(104, 112, 30, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = C.rose; ctx.lineWidth = 4; ctx.lineCap = 'round'
  ;[[90, 104, 118], [90, 112, 109], [90, 120, 102]].forEach(([x1, y, x2], i) => {
    ctx.beginPath(); ctx.moveTo(x1, y - 4 + i * 2); ctx.lineTo(x2 + 14, y - 4 + i * 2); ctx.stroke()
  })
  ctx.fillStyle = C.java
  ctx.font = `700 40px ${SERIF}`
  ctx.textBaseline = 'middle'
  ctx.fillText('Between the Lines', 152, 114)

  // Card in the type's own colour, with its family symbol
  const st = typeStyle(result.type)
  const cx = 72, cy = 200, cw = W - 144, ch = 1000
  ctx.fillStyle = st.bg
  roundRect(ctx, cx, cy, cw, ch, 48)
  ctx.fill()

  ctx.textBaseline = 'alphabetic'
  ctx.save()
  ctx.translate(cx + cw - 64 - 96, cy + 56)
  ctx.scale(2, 2)
  ctx.strokeStyle = st.accent; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(st.glyph))
  ctx.restore()
  ctx.fillStyle = st.accent
  ctx.font = `700 26px ${SANS}`
  ctx.fillText(`MY PREDICTED TYPE · ${st.family.toUpperCase()}`, cx + 64, cy + 96)

  ctx.fillStyle = C.cream
  ctx.font = `700 210px ${SERIF}`
  ctx.fillText(result.type, cx + 56, cy + 300)

  ctx.fillStyle = st.accent
  ctx.font = `600 44px ${SERIF}`
  ctx.fillText(result.name, cx + 64, cy + 372)

  ctx.fillStyle = C.cream
  ctx.font = `400 30px ${SANS}`
  const descLines = wrap(ctx, result.description || '', cw - 128)
  descLines.slice(0, 3).forEach((l, i) => ctx.fillText(l, cx + 64, cy + 432 + i * 42))

  // Bars
  let by = cy + 580
  for (const a of result.axes) {
    const pct = Math.round(a.confidence * 100)
    ctx.font = `400 28px ${SANS}`
    ctx.fillStyle = C.cream
    const left = a.firstWins ? `${a.first} · ${a.firstLabel} ${pct}%` : `${a.firstLabel} · ${a.first}`
    const right = a.firstWins ? `${a.secondLabel} · ${a.second}` : `${a.second} · ${a.secondLabel} ${pct}%`
    ctx.textAlign = 'left'; ctx.fillText(left, cx + 64, by)
    ctx.textAlign = 'right'; ctx.fillText(right, cx + cw - 64, by)
    ctx.textAlign = 'left'
    const tx = cx + 64, tw = cw - 128, ty = by + 20
    ctx.fillStyle = 'rgba(245,239,198,0.18)'
    roundRect(ctx, tx, ty, tw, 16, 8); ctx.fill()
    ctx.fillStyle = st.accent
    const fw = (tw * pct) / 100
    roundRect(ctx, a.firstWins ? tx : tx + tw - fw, ty, fw, 16, 8); ctx.fill()
    by += 92
  }

  // Disclaimer inside the card, under the bars
  ctx.fillStyle = st.accent
  ctx.globalAlpha = 0.75
  ctx.font = `400 22px ${SANS}`
  ctx.fillText('Just for fun · not a psychological test', cx + 64, cy + ch - 36)
  ctx.globalAlpha = 1

  // Footer: "Find yours at" + site address, shrunk to fit if the address is long
  ctx.fillStyle = C.soil
  ctx.font = `400 26px ${SANS}`
  ctx.fillText('Find yours at', 72, 1262)
  let size = 34
  ctx.font = `700 ${size}px ${SANS}`
  while (ctx.measureText(host).width > W - 144 && size > 18) {
    size -= 1
    ctx.font = `700 ${size}px ${SANS}`
  }
  ctx.fillStyle = C.java
  ctx.fillText(host, 72, 1306)

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}
