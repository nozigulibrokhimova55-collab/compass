import type { ReactNode } from 'react'
import { CursorTag } from './CursorTag'
import { SkyBackground } from './SkyBackground'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

/** Sky with clouds, the "You" cursor tag, site header, the page content, and the footer. For every page except the landing page. */
export function PageShell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-screen flex-col font-inter text-navy antialiased">
      <SkyBackground />
      <CursorTag />
      <SiteHeader />
      <main id="main" className={`mx-auto w-full max-w-[1240px] flex-1 px-4 pb-28 pt-16 md:px-8 md:pt-20 ${className}`}>
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
