import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../lib/motion'

/**
 * A small blue "You" tag that follows the mouse with a soft lag, like a shared design file.
 * Only with a real mouse and when motion is allowed. Decorative, so screen readers skip it.
 * It hides over text fields and while the mouse is outside the window.
 */
export function CursorTag({ label = 'You' }: { label?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    let x = -100
    let y = -100
    let tx = x
    let ty = y
    let frame = 0
    let shown = false

    const tick = () => {
      // Ease toward the mouse: about a tenth of a second behind it.
      x += (tx - x) * 0.22
      y += (ty - y) * 0.22
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0
    }
    const setShown = (on: boolean) => {
      if (on === shown) return
      shown = on
      el.classList.toggle('is-on', on)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX + 14
      ty = e.clientY + 18
      if (!shown) {
        x = tx
        y = ty
      }
      const target = e.target as Element | null
      setShown(!target?.closest('input, textarea, select, [contenteditable="true"]'))
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onLeave = () => setShown(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="cursor-tag">
      {label}
    </div>
  )
}
