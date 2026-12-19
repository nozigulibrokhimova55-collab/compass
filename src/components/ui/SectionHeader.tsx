import type { ReactNode } from 'react'
import { Chars, Kinetic } from './Kinetic'
import { StickyNote } from './StickyNote'

type SectionHeaderProps = {
  /** Small handwritten line above the headline, e.g. "first things first". */
  script: string
  /** The headline, in sentence case. */
  title: string
  /** Optional last words, shown in orange on a soft white marker, e.g. title "Who are" + highlight "you?". */
  highlight?: string
  /** Optional sticky note under the headline. */
  note?: ReactNode
  as?: 'h1' | 'h2'
  id?: string
  align?: 'center' | 'left'
  /** `md` for page tops where a form follows (log in, sign up); `sm` for pages inside the app areas. */
  size?: 'lg' | 'md' | 'sm'
  className?: string
}

const SIZES = {
  lg: 'text-[42px] sm:text-[60px] lg:text-[80px]',
  md: 'text-[40px] sm:text-[52px] lg:text-[64px]',
  sm: 'text-[34px] sm:text-[42px] lg:text-[50px]',
}

/** Orange script line, a bold sentence-case headline that reacts to the mouse (last words in orange), and a sticky note. */
export function SectionHeader({ script, title, highlight, note, as = 'h2', id, align = 'center', size = 'lg', className = '' }: SectionHeaderProps) {
  const center = align === 'center'
  return (
    <header className={`flex flex-col ${center ? 'items-center text-center' : 'items-start text-left'} ${className}`}>
      <p className="w-fit -rotate-2 rounded-full bg-white/85 px-4 py-0.5 font-hand text-[24px] font-bold leading-9 text-accent-strong backdrop-blur-sm md:text-[28px]">
        {script}
      </p>
      <Kinetic
        as={as}
        id={id}
        label={highlight ? `${title} ${highlight}` : title}
        className={`mt-3 font-grotesk font-extrabold leading-[1.04] tracking-[-0.025em] text-navy ${SIZES[size]}`}
      >
        <Chars text={title} />
        {highlight && (
          <>
            {' '}
            <span className="marker">
              <Chars text={highlight} />
            </span>
          </>
        )}
      </Kinetic>
      {note && <StickyNote className="mt-6">{note}</StickyNote>}
    </header>
  )
}
