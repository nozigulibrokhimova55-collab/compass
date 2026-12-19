import type { ElementType, ReactNode } from 'react'
import { useInView } from './useInView'

type FrameProps = {
  children: ReactNode
  /** Short label in a pill at the top of the card, in sentence case, e.g. "Question 3". */
  label?: string
  /** Extra content at the top right of the card, e.g. a due date or a status pill. */
  tabEnd?: ReactNode
  /** white (default), navy (dark), glass (frosted, the sky shows through), paper (warm off-white), note (sticky-note beige). */
  tone?: 'white' | 'navy' | 'glass' | 'paper' | 'note'
  /** Keep a soft blue ring around the card (e.g. a picked role card or an approved question). */
  selected?: boolean
  /** Lift slightly on hover. Only for cards you can click or pick. */
  hoverable?: boolean
  as?: ElementType
  id?: string
  className?: string
  /** Classes for the card body (padding, layout). */
  bodyClassName?: string
}

const TONES = {
  white: 'border border-white/70 bg-white text-navy',
  navy: 'bg-navy text-white',
  glass: 'border border-white/60 bg-white/70 text-navy backdrop-blur-md',
  paper: 'bg-paper text-navy',
  note: 'bg-note text-navy',
}

/** A soft rounded card. It slides up the first time it scrolls into view and lifts a little on hover. */
export function Frame({
  children,
  label,
  tabEnd,
  tone = 'white',
  selected = false,
  hoverable = false,
  as: Tag = 'div',
  id,
  className = '',
  bodyClassName = 'p-6 md:p-7',
}: FrameProps) {
  const { ref, seen } = useInView<HTMLElement>()
  const navy = tone === 'navy'
  const cardColors = TONES[tone]
  const ring = selected ? 'ring-2 ring-select ring-offset-2 ring-offset-transparent' : ''
  const top = label || tabEnd

  return (
    <Tag ref={ref} id={id} className={`reveal ${seen ? 'is-visible' : ''} ${className}`}>
      <div className={`soft-card relative h-full rounded-[28px] shadow-card ${hoverable ? 'is-hoverable' : ''} ${ring} ${cardColors} ${bodyClassName}`}>
        {top && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            {label ? (
              <span className={`rounded-full px-3 py-1 font-inter text-[13px] font-semibold ${navy ? 'bg-white/10 text-white' : 'bg-[#EEF4FB] text-navy'}`}>{label}</span>
            ) : (
              <span />
            )}
            {tabEnd}
          </div>
        )}
        {children}
      </div>
    </Tag>
  )
}
