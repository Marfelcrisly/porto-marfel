import { useRef } from 'react'
import { profile } from '../../content/profile'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { useScrollTo } from '../../lib/lenis'
import { Logo } from '../ui/Logo'

/**
 * Fixed header. Slides away while scrolling down, returns on scroll up, and gains a frosted
 * backdrop once the page has scrolled.
 */
export function Header({ menuOpen, onToggleMenu }: { menuOpen: boolean; onToggleMenu: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const scrollTo = useScrollTo()

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const slide = gsap.quickTo(el, 'yPercent', { duration: 0.6, ease: 'power3.out' })
      const trigger = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const scrolled = self.scroll() > 64
          el.dataset.scrolled = scrolled ? 'true' : 'false'
          slide(scrolled && self.direction === 1 && !el.matches(':focus-within') ? -110 : 0)
        },
      })
      return () => trigger.kill()
    },
    { scope: ref },
  )

  return (
    <header
      ref={ref}
      data-scrolled="false"
      className="group/header fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter] duration-500 data-[scrolled=true]:bg-void/55 data-[scrolled=true]:backdrop-blur-md"
    >
      <div className="container-frontier flex h-16 items-center justify-between gap-6 md:h-[4.5rem]">
        <a
          href="#top"
          className="flex items-center gap-3 rounded-full"
          aria-label={`${profile.name} — back to the top`}
          onClick={(event) => {
            event.preventDefault()
            scrollTo('#top')
          }}
        >
          <Logo className="h-8 w-8" />
          <span className="text-sm font-semibold tracking-wide [font-stretch:110%]">{profile.name}</span>
        </a>

        <button
          type="button"
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          className="label-mono flex items-center gap-3 rounded-full border border-white/15 py-2.5 pr-4 pl-3.5 text-snow transition-colors hover:border-white/40"
          data-cursor="Open"
        >
          <span aria-hidden="true" className="flex w-4 flex-col gap-[3px]">
            <span className="h-px w-full bg-current" />
            <span className="h-px w-2/3 bg-current" />
          </span>
          Menu
        </button>
      </div>
    </header>
  )
}
