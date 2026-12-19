import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../lib/motion'

type Props = {
  /** One string per line. Drawn in uppercase with the display font. */
  lines: string[]
  /** Lines to use on narrow screens (under 560px wide), where one long line gets too small to read. */
  narrowLines?: string[]
  /** Read by screen readers instead of the dots. */
  label: string
  className?: string
}

const ORANGE = '#E8572A'
const NAVY = '#161B26'
const FONT = '"Anton", "Impact", "Arial Narrow", sans-serif'

/**
 * A big headline drawn as thousands of small round dots, orange with navy zigzag stripes.
 * The dots fly in on load. The mouse (or a finger) pushes them aside like water and they
 * spring back. With reduced motion the dots just sit still. The real text is in an sr-only h1.
 */
export function ParticleHeadline({ lines, narrowLines, label, className = '' }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const key = lines.join('\n')
  const narrowKey = (narrowLines ?? lines).join('\n')

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!wrap || !canvas || !ctx) return
    const reduced = prefersReducedMotion()
    let text = key.split('\n')

    let n = 0
    let hx = new Float32Array(0)
    let hy = hx
    let x = hx
    let y = hx
    let vx = hx
    let vy = hx
    let navy = new Uint8Array(0)
    let dot = 2
    let width = 0
    let height = 0
    let pad = 0
    let frame = 0
    let visible = true
    let disposed = false
    // Pointer, relative to the canvas. Far away when it isn't over the headline.
    let px = -9999
    let py = -9999
    let pvx = 0
    let pvy = 0
    let radius = 80

    const build = () => {
      const w = wrap.clientWidth
      if (!w || w === width) return
      width = w
      text = (w < 560 ? narrowKey : key).split('\n')
      // Fit the widest line to the width.
      const probe = document.createElement('canvas').getContext('2d')!
      probe.font = `400 100px ${FONT}`
      const widest = Math.max(...text.map((l) => probe.measureText(l).width))
      // Fit the widest line to the width, capped so very wide screens stay reasonable.
      const size = Math.min(300, window.innerHeight * 0.3, (w * 100) / widest)
      const lineH = size * 0.94
      pad = Math.round(size * 0.18)
      height = Math.round(lineH * text.length + pad * 2)
      radius = Math.max(48, size * 0.55)

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Draw the text once off screen and sample it on a grid.
      const off = document.createElement('canvas')
      off.width = w
      off.height = height
      const o = off.getContext('2d')!
      o.font = `400 ${size}px ${FONT}`
      o.textAlign = 'center'
      o.textBaseline = 'middle'
      o.fillStyle = '#000'
      text.forEach((l, i) => o.fillText(l, w / 2, pad + lineH * (i + 0.5) + size * 0.02))
      const data = o.getImageData(0, 0, w, height).data

      const gap = Math.max(3, Math.round(size / 38))
      dot = gap * 0.42
      const stripe = gap * 8
      const pts: number[] = []
      for (let yy = 0; yy < height; yy += gap) {
        for (let xx = 0; xx < w; xx += gap) {
          if (data[(yy * w + xx) * 4 + 3] > 128) pts.push(xx, yy)
        }
      }
      n = pts.length / 2
      hx = new Float32Array(n)
      hy = new Float32Array(n)
      x = new Float32Array(n)
      y = new Float32Array(n)
      vx = new Float32Array(n)
      vy = new Float32Array(n)
      navy = new Uint8Array(n)
      for (let i = 0; i < n; i++) {
        const a = pts[i * 2]
        const b = pts[i * 2 + 1]
        hx[i] = a
        hy[i] = b
        // Zigzag stripes: shift each row sideways by a triangle wave, then band it.
        const t = (b / (gap * 6)) % 2
        const shift = Math.abs(t - 1) * gap * 4
        navy[i] = ((a + shift) % stripe) / stripe < 0.16 ? 1 : 0
        if (reduced) {
          x[i] = a
          y[i] = b
        } else {
          // Start scattered, fly home.
          const ang = Math.random() * Math.PI * 2
          const r = 80 + Math.random() * 260
          x[i] = a + Math.cos(ang) * r
          y[i] = b + Math.sin(ang) * r * 0.6
        }
      }
      draw()
      wake()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      for (let c = 0; c < 2; c++) {
        ctx.fillStyle = c ? NAVY : ORANGE
        ctx.beginPath()
        for (let i = 0; i < n; i++) {
          if (navy[i] !== c) continue
          ctx.moveTo(x[i] + dot, y[i])
          ctx.arc(x[i], y[i], dot, 0, Math.PI * 2)
        }
        ctx.fill()
      }
    }

    const step = () => {
      frame = 0
      if (disposed || !visible) return
      const r2 = radius * radius
      let moving = 0
      for (let i = 0; i < n; i++) {
        const dx = x[i] - px
        const dy = y[i] - py
        const d2 = dx * dx + dy * dy
        if (d2 < r2 && d2 > 0.01) {
          const d = Math.sqrt(d2)
          const f = (1 - d / radius) * 3.2
          vx[i] += (dx / d) * f + pvx * f * 0.08
          vy[i] += (dy / d) * f + pvy * f * 0.08
        }
        // Spring home, with damping.
        vx[i] = (vx[i] + (hx[i] - x[i]) * 0.045) * 0.86
        vy[i] = (vy[i] + (hy[i] - y[i]) * 0.045) * 0.86
        x[i] += vx[i]
        y[i] += vy[i]
        if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.02 || Math.abs(hx[i] - x[i]) + Math.abs(hy[i] - y[i]) > 0.3) moving++
      }
      pvx *= 0.8
      pvy *= 0.8
      draw()
      if (moving > 0) frame = requestAnimationFrame(step)
    }

    const wake = () => {
      if (reduced || frame || !visible) return
      frame = requestAnimationFrame(step)
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      const nx = e.clientX - r.left
      const ny = e.clientY - r.top
      if (nx < -radius || ny < -radius || nx > r.width + radius || ny > r.height + radius) {
        px = py = -9999
        return
      }
      if (px > -9000) {
        pvx = nx - px
        pvy = ny - py
      }
      px = nx
      py = ny
      wake()
    }
    const onLeave = () => {
      px = py = -9999
    }

    const ro = new ResizeObserver(() => build())
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })

    void document.fonts.load(`400 100px ${FONT}`).finally(() => {
      if (disposed) return
      build()
      ro.observe(wrap)
      io.observe(wrap)
    })
    if (!reduced) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
    }
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [key, narrowKey])

  return (
    <div ref={wrapRef} className={`w-full ${className}`}>
      <h1 className="sr-only">{label}</h1>
      <canvas ref={canvasRef} aria-hidden="true" className="block w-full" />
    </div>
  )
}
