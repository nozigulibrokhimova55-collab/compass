import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../Icon'

const KEY = 'compass.promo.closed'

/**
 * Navy bar that slides up from the bottom once the hero is scrolled past: an orange block,
 * one line about making a quiz from a textbook chapter, a button, and "Maybe later" (remembered
 * for this visit). Hidden again near the footer so it never covers the links there.
 */
export function PromoBar() {
  const [closed, setClosed] = useState(() => sessionStorage.getItem(KEY) === '1')
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (closed) return
    const onScroll = () => {
      const footer = document.querySelector('footer')
      const nearFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight - 40 : false
      setShow(window.scrollY > window.innerHeight * 0.7 && !nearFooter)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [closed])

  if (closed) return null

  const close = () => {
    sessionStorage.setItem(KEY, '1')
    setClosed(true)
  }

  return (
    <aside
      aria-label="Try Compass"
      className={`promo-bar fixed inset-x-3 bottom-3 z-40 mx-auto max-w-[720px] ${show ? 'is-on' : ''}`}
      // Keep it out of the tab order while it's hidden.
      inert={!show}
    >
      <div className="relative flex items-center gap-3 rounded-[22px] bg-navy p-2 pr-3 text-white shadow-float md:gap-4 md:pr-4">
        <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl bg-accent-strong px-3 py-2 text-center md:px-4">
          <span className="font-grotesk text-[22px] font-bold leading-none md:text-[26px]">1 PDF</span>
          <span className="mt-0.5 font-inter text-[11px] font-semibold leading-none text-white">is all it takes</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-grotesk text-[16px] font-bold leading-tight md:text-[19px]">Your textbook, turned into quizzes.</p>
          <p className="hidden font-inter text-[14px] leading-snug text-white/80 sm:block">Upload a chapter, check every question, publish.</p>
        </div>
        <Link
          to="/signup?role=teacher"
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 font-inter text-[14px] font-semibold text-navy transition-transform active:scale-[0.97] md:text-[15px]"
        >
          <span className="hidden sm:inline">Start as a teacher</span>
          <span className="sm:hidden">Start</span>
          <Icon name="arrow_forward" className="text-[18px]" />
        </Link>
        <button type="button" onClick={close} className="hidden min-h-11 cursor-pointer px-1 font-inter text-[14px] text-white/75 hover:text-white md:block">
          Maybe later
        </button>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute -right-2 -top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white text-navy shadow-card md:hidden"
        >
          <Icon name="close" className="text-[16px]" />
        </button>
      </div>
    </aside>
  )
}
