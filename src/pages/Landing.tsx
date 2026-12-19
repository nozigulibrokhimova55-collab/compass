import { useEffect, type MouseEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { FeaturesScroller } from '../components/landing/FeaturesScroller'
import { GravityToy } from '../components/landing/GravityToy'
import { ParticleHeadline } from '../components/landing/ParticleHeadline'
import { PromoBar } from '../components/landing/PromoBar'
import { RolePicker } from '../components/landing/RolePicker'
import { Accordion } from '../components/ui/Accordion'
import { Button } from '../components/ui/Button'
import { SectionHeader } from '../components/ui/SectionHeader'
import { SiteFooter } from '../components/ui/SiteFooter'
import { SiteHeader } from '../components/ui/SiteHeader'
import { SkyBackground } from '../components/ui/SkyBackground'
import { ThreadCard, type Person } from '../components/ui/ThreadCard'
import { CursorTag } from '../components/ui/CursorTag'
import { scrollToId, startSmoothScroll } from '../lib/smoothScroll'

const container = 'mx-auto w-full max-w-[1240px] px-4 md:px-8'

const jump = (id: string) => (e: MouseEvent) => {
  e.preventDefault()
  scrollToId(id)
}

const TEACHER: Person = { name: 'Ms. Park', initials: 'MP', tone: 'beige' }
const COMPASS: Person = { name: 'Compass', initials: 'C', tone: 'orange' }

const FAQ = [
  {
    title: 'Where do the quiz questions come from?',
    body: 'From your own textbook. Upload a chapter as a PDF, and Compass writes questions from those pages only. Each question shows the pages it came from, and nothing reaches students until you approve it.',
  },
  {
    title: 'Do students see each other’s scores?',
    body: 'No. Students only ever see their own work, compared with how they did before. There are no rankings and no leaderboards.',
  },
  {
    title: 'What does a parent see?',
    body: 'How their own child is doing, in plain words and in their language: attendance, what is going well, what to practice, and what’s coming up in class.',
  },
  {
    title: 'What happens after a student gets something wrong?',
    body: 'The question comes back in a short retry a few days later, and again a week after that, until they get it right twice in a row.',
  },
  {
    title: 'Can I use any textbook?',
    body: 'Any PDF, Markdown or text file you have the right to use. You confirm that when you upload it. If you add a credit line, it shows on every quiz made from it.',
  },
]

export default function Landing() {
  const { hash } = useLocation()

  useEffect(() => startSmoothScroll(), [])

  // Arriving from another page via /#features etc.
  useEffect(() => {
    if (!hash) return
    const t = window.setTimeout(() => scrollToId(hash.slice(1)), 150)
    return () => window.clearTimeout(t)
  }, [hash])

  return (
    <div className="min-h-screen font-inter text-navy antialiased">
      <SkyBackground />
      <CursorTag />
      <SiteHeader />

      <main>
        {/* Hero: a dot headline the mouse can push around. */}
        <section id="about" className={`${container} relative flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center pb-28 pt-10 text-center`}>
          <p className="hero-in inline-flex items-center gap-2.5 rounded-full border border-white/70 bg-white/80 py-1.5 pl-1.5 pr-4 font-inter text-[15px] font-semibold text-navy shadow-card backdrop-blur-md">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-strong text-white">
              <Icon name="science" className="text-[18px]" />
            </span>
            Made for high school science classes
          </p>

          <ParticleHeadline lines={['NO MORE GUESSWORK.']} narrowLines={['NO MORE', 'GUESSWORK.']} label="No more guesswork." className="mt-6 w-[calc(100vw-2rem)] max-w-[1600px] md:w-[calc(100vw-4rem)]" />

          <p className="hero-in mt-4 rounded-full bg-white/85 px-3 py-1 font-mono text-[12px] font-semibold uppercase tracking-[0.2em] text-accent-strong backdrop-blur-sm [animation-delay:200ms]">
            Every wrong answer has a reason ✦
          </p>
          <p className="hero-in mt-5 max-w-[600px] rounded-[24px] bg-white/80 px-6 py-4 font-inter text-[18px] leading-[29px] text-navy shadow-card backdrop-blur-md [animation-delay:280ms]">
            Most quizzes stop at a score. Compass finds the idea behind each wrong answer, so teachers know what to reteach, students know what to practice, and parents know what to ask at dinner.
          </p>
          <div className="hero-in mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row [animation-delay:360ms]">
            <Button href="#who-are-you" onClick={jump('who-are-you')} size="lg" icon="arrow_forward">
              Get started
            </Button>
            <Button href="#how-it-works" onClick={jump('how-it-works')} size="lg" variant="outline">
              See how it works
            </Button>
          </div>

          {/* Corner notes, like the margins of a poster. */}
          <p className="absolute bottom-7 left-4 hidden rounded-lg bg-white/75 px-2.5 py-1.5 text-left font-mono text-[11px] font-semibold uppercase leading-4 tracking-[0.14em] text-navy backdrop-blur-sm md:left-8 md:block">
            A capstone project
            <br />
            Sungkyunkwan University
          </p>
          <p className="absolute bottom-7 right-4 hidden rounded-lg bg-white/75 px-2.5 py-1.5 text-right font-mono text-[11px] font-semibold uppercase leading-4 tracking-[0.14em] text-navy backdrop-blur-sm md:right-8 md:block">
            For teachers, students
            <br />
            and parents
          </p>
          <a
            href="#how-it-works"
            onClick={jump('how-it-works')}
            className="scroll-hint absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-white/80 px-3 py-1 font-mono text-[13px] font-semibold tracking-[0.08em] text-navy backdrop-blur-sm hover:bg-white"
          >
            scroll ↓
          </a>
        </section>

        {/* How it works: one sample conversation. */}
        <section id="how-it-works" className={`${container} py-24 md:py-32`}>
          <SectionHeader script="how it works" title="Upload. Check." highlight="Teach." note="One chapter in, one quiz out. Here’s how a week goes." />
          <ThreadCard
            stagger
            className="mx-auto mt-14 max-w-2xl"
            title="Ms. Park × Compass"
            subtitle="Physics 1 · Sample"
            people={[TEACHER, COMPASS]}
            items={[
              { kind: 'divider', label: '01 · Upload' },
              { kind: 'message', from: TEACHER, mine: true, time: 'Mon 8:02', text: 'Here’s chapter 3 from our physics book.', files: [{ name: 'chapter_3.pdf', icon: 'picture_as_pdf' }] },
              { kind: 'message', from: COMPASS, time: 'Mon 8:03', text: 'Found it: Newton’s laws, pages 37 to 60. I wrote 10 questions from those pages. Nothing goes out until you approve each one.' },
              { kind: 'divider', label: '02 · Check' },
              { kind: 'message', from: TEACHER, mine: true, time: 'Mon 8:10', text: 'Question 4 is too easy. Make it harder?' },
              { kind: 'message', from: COMPASS, time: 'Mon 8:10', text: 'Done. The new one is about a sled on ice, from page 41.' },
              { kind: 'divider', label: '03 · See why' },
              { kind: 'message', from: COMPASS, time: 'Wed 15:30', text: '6 students picked “heavier things fall faster.” Here’s a 10-minute review for Thursday.', files: [{ name: 'Review plan', icon: 'checklist' }] },
              { kind: 'message', from: TEACHER, mine: true, time: 'Wed 15:41', text: 'Perfect, approving it.' },
            ]}
          />
        </section>

        <FeaturesScroller />

        <section id="who-are-you" className={`${container} py-24 md:py-32`}>
          <RolePicker />
        </section>

        {/* A toy: press the button, things fall. */}
        <section className={`${container} pb-10 pt-16 md:pt-24`}>
          <SectionHeader script="we had to, it’s a science class" title="This button tests" highlight="gravity." note="Newton needed one apple. You can have more." />
          <GravityToy />
        </section>

        {/* Questions, on a paper band instead of cards. */}
        <section className="px-3 pb-24 md:px-6">
          <div className="mx-auto max-w-[1240px] rounded-[40px] bg-paper px-5 py-16 md:px-16 md:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div>
                <p className="w-fit -rotate-2 font-hand text-[28px] font-bold leading-9 text-accent-strong">good to know</p>
                <h2 className="mt-2 font-grotesk text-[40px] font-bold leading-[1.04] tracking-[-0.025em] text-navy md:text-[56px]">
                  What people <span className="text-accent-strong">ask first.</span>
                </h2>
                <p className="mt-5 max-w-sm font-inter text-[17px] leading-7 text-navy-soft">Short answers. If yours isn’t here, the email at the bottom of the page reaches us.</p>
              </div>
              <Accordion variant="lines" items={FAQ} defaultOpen={0} />
            </div>
          </div>
        </section>
      </main>

      <PromoBar />
      <SiteFooter />
    </div>
  )
}
