import { CURRENT_YEAR, profile } from '../../content/profile'
import { useScrollTo } from '../../lib/lenis'
import { ArrowUpRight } from '../ui/Icons'
import { LiveClock } from '../ui/LiveClock'

export function Footer() {
  const scrollTo = useScrollTo()

  return (
    <footer className="border-t border-white/[0.07]">
      <div className="container-frontier flex flex-col gap-6 py-8 text-sm text-fog md:flex-row md:items-center md:justify-between">
        <p>
          © {CURRENT_YEAR} {profile.name}. Designed &amp; built with React, TypeScript, Tailwind CSS and GSAP.
        </p>
        <p className="label-mono">
          {profile.location} · <LiveClock timeZone={profile.timeZone} /> {profile.timeZoneLabel}
        </p>
        <div className="flex items-center gap-6">
          <a
            href={profile.links.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-mist hover:text-snow"
          >
            GitHub <ArrowUpRight />
          </a>
          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault()
              scrollTo('#top')
            }}
            className="text-mist hover:text-snow"
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  )
}
