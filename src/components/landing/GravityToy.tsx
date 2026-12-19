import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../lib/motion'
import { Button } from '../ui/Button'

/** Things a science class might drop. */
const THINGS = ['🍎', '🍏', '🪐', '🧪', '🔭', '🧲', '⚛️', '🌍', '🔬', '📐', '🍎', '🧑‍🔬']
const LABELS = ['Drop an apple', 'One more', 'Okay, Newton', 'That’s a lot of gravity', 'Drop everything']
const MAX = 48
const GRAVITY = 0.55
const SIZE = 44

type Body = { id: number; ch: string; x: number; y: number; vx: number; vy: number; r: number; rot: number; vr: number }

/** A new thing just above the box, somewhere across its middle, with a little spin. */
function newBody(id: number, width: number): Body {
  const r = SIZE / 2 + Math.random() * 6
  return {
    id,
    ch: THINGS[Math.floor(Math.random() * THINGS.length)],
    x: width * (0.15 + Math.random() * 0.7),
    y: -r - Math.random() * 160,
    vx: (Math.random() - 0.5) * 4,
    vy: Math.random() * 2,
    r,
    rot: Math.random() * 360,
    vr: (Math.random() - 0.5) * 8,
  }
}

/**
 * A small physics toy: each press drops science things that fall, bounce and pile up on the floor.
 * Plain DOM nodes moved with transforms, simple circle physics. With reduced motion they appear
 * already resting in a pile.
 */
export function GravityToy() {
  const boxRef = useRef<HTMLDivElement>(null)
  const nodes = useRef(new Map<number, HTMLSpanElement>())
  const bodies = useRef<Body[]>([])
  const frame = useRef(0)
  const nextId = useRef(1)
  const [items, setItems] = useState<{ id: number; ch: string }[]>([])
  const [presses, setPresses] = useState(0)

  const render = () => {
    for (const b of bodies.current) {
      const el = nodes.current.get(b.id)
      if (el) el.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0) rotate(${b.rot}deg)`
    }
  }

  const simulate = () => {
    const box = boxRef.current
    if (!box) return 0
    const w = box.clientWidth
    const h = box.clientHeight
    const bs = bodies.current
    let moving = 0
    for (const b of bs) {
      b.vy += GRAVITY
      b.x += b.vx
      b.y += b.vy
      b.rot += b.vr
      if (b.y + b.r > h) {
        b.y = h - b.r
        b.vy *= -0.38
        b.vx *= 0.9
        b.vr *= 0.8
      }
      if (b.x - b.r < 0) {
        b.x = b.r
        b.vx *= -0.5
      } else if (b.x + b.r > w) {
        b.x = w - b.r
        b.vx *= -0.5
      }
    }
    // Push overlapping things apart, a few passes so piles settle.
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i]
          const b = bs[j]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const min = a.r + b.r
          const d2 = dx * dx + dy * dy
          if (d2 >= min * min || d2 === 0) continue
          const d = Math.sqrt(d2)
          const push = (min - d) / 2
          const nx = dx / d
          const ny = dy / d
          a.x -= nx * push
          a.y -= ny * push
          b.x += nx * push
          b.y += ny * push
          const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (rel < 0) {
            const k = rel * 0.6
            a.vx += nx * k
            a.vy += ny * k
            b.vx -= nx * k
            b.vy -= ny * k
          }
        }
      }
    }
    for (const b of bs) {
      b.vx *= 0.995
      if (Math.abs(b.vx) + Math.abs(b.vy) > 0.15) moving++
    }
    return moving
  }

  const loop = () => {
    const moving = simulate()
    render()
    frame.current = moving ? requestAnimationFrame(loop) : 0
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const drop = () => {
    const box = boxRef.current
    if (!box) return
    const w = box.clientWidth
    const count = Math.min(1 + presses * 2, 10)
    const added: Body[] = []
    for (let k = 0; k < count; k++) added.push(newBody(nextId.current++, w))
    bodies.current = [...bodies.current, ...added].slice(-MAX)
    setItems(bodies.current.map((b) => ({ id: b.id, ch: b.ch })))
    setPresses((p) => p + 1)

    if (prefersReducedMotion()) {
      // Settle right away, no falling.
      for (let i = 0; i < 400 && simulate(); i++);
      for (const b of bodies.current) b.vr = 0
      requestAnimationFrame(render)
      return
    }
    if (!frame.current) frame.current = requestAnimationFrame(loop)
  }

  const clear = () => {
    bodies.current = []
    setItems([])
    setPresses(0)
  }

  return (
    <div className="relative">
      <div ref={boxRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-40 bottom-0 overflow-hidden">
        {items.map((it) => (
          <span
            key={it.id}
            ref={(el) => {
              if (el) nodes.current.set(it.id, el)
              else nodes.current.delete(it.id)
            }}
            className="absolute left-0 top-0 flex items-center justify-center text-[40px] leading-none will-change-transform"
            style={{ width: SIZE, height: SIZE, transform: 'translate3d(-200px, -200px, 0)' }}
          >
            {it.ch}
          </span>
        ))}
      </div>
      <div className="relative flex min-h-[200px] flex-col items-center justify-start gap-3 pt-4">
        <Button onClick={drop} variant={presses >= LABELS.length - 1 ? 'navy' : 'orange'} icon="arrow_downward">
          {LABELS[Math.min(presses, LABELS.length - 1)]}
        </Button>
        {items.length > 0 && (
          <button type="button" onClick={clear} className="cursor-pointer rounded-full bg-white/80 px-3 py-1 font-inter text-[14px] font-semibold text-navy underline-offset-4 backdrop-blur-sm hover:underline">
            Clean up
          </button>
        )}
        <p className="sr-only" aria-live="polite">
          {items.length ? `${items.length} things on the floor.` : ''}
        </p>
      </div>
    </div>
  )
}
