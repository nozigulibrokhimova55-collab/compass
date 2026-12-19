import { useId, useState, type ReactNode } from 'react'
import { Icon } from '../Icon'

type AccordionItem = { title: string; body: ReactNode }

/** Questions with orange numbers and a plus that turns into a cross when open: rounded cards, or plain lines. */
export function Accordion({
  items,
  defaultOpen = 0,
  variant = 'cards',
  className = '',
}: {
  items: AccordionItem[]
  defaultOpen?: number | null
  /** `cards`: one rounded card per question. `lines`: no cards, a thin line between questions (for paper or navy bands). */
  variant?: 'cards' | 'lines'
  className?: string
}) {
  const lines = variant === 'lines'
  const [open, setOpen] = useState<number | null>(defaultOpen)
  const base = useId()

  return (
    <div className={`flex flex-col ${lines ? 'border-t border-navy/15' : 'gap-4'} ${className}`}>
      {items.map((item, i) => {
        const isOpen = open === i
        const btn = `${base}-b${i}`
        const panel = `${base}-p${i}`
        return (
          <div key={i}>
            <div className="relative">
              <div className={lines ? 'border-b border-navy/15' : `rounded-[24px] border bg-white shadow-card transition-colors ${isOpen ? 'border-select' : 'border-white/70'}`}>
                <h3>
                  <button
                    id={btn}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className={`group flex w-full cursor-pointer items-center gap-4 text-left ${lines ? 'py-6' : 'px-5 py-5 md:px-7'}`}
                  >
                    <span className="font-grotesk text-[22px] font-black tabular-nums text-accent-strong">{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1 font-grotesk text-[19px] font-bold leading-6 tracking-[-0.01em] text-navy md:text-[21px]">{item.title}</span>
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-navy text-navy transition-[transform,background-color,color] duration-300 group-hover:bg-navy group-hover:text-white ${isOpen ? 'rotate-45 bg-navy text-white' : ''}`}
                    >
                      <Icon name="add" className="text-[20px]" />
                    </span>
                  </button>
                </h3>
                <div id={panel} role="region" aria-labelledby={btn} hidden={!isOpen} className={`animate-fade-up pb-6 font-inter text-[16px] leading-7 text-navy-soft ${lines ? 'pl-[44px] pr-12' : 'px-5 md:px-7 md:pl-[76px]'}`}>
                  {item.body}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
