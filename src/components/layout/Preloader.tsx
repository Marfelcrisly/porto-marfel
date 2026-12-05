import { useRef, useState } from 'react'
import { profile } from '../../content/profile'
import { useReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, useGSAP } from '../../lib/gsap'
import { Logo } from '../ui/Logo'

const SEEN_KEY = 'frontier:intro-seen'
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/**
 * The frontier gate. Counts up while fonts load (capped at 2.2s), then splits open along a
 * horizon line and hands over to the hero. Short on repeat visits within a session; skipped
 * entirely for reduced motion. The page underneath is already rendered — nothing waits on it.
 */
export function Preloader({ onReveal }: { onReveal: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const [gone, setGone] = useState(false)

  useGSAP(
    () => {
      if (reduced) {
        onReveal()
        setGone(true)
        return
      }

      let seen = false
      try {
        seen = sessionStorage.getItem(SEEN_KEY) === '1'
        sessionStorage.setItem(SEEN_KEY, '1')
      } catch {
        /* storage unavailable (privacy mode) — play the full intro */
      }
      const duration = seen ? 0.55 : 1.2
      const html = document.documentElement
      html.classList.add('is-loading')

      const progress = { value: 0 }
      const tl = gsap.timeline({ paused: true })
      tl.to(
        progress,
        {
          value: 100,
          duration,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (counter.current) counter.current.textContent = String(Math.round(progress.value)).padStart(3, '0')
          },
        },
        0,
      )
        .to('[data-gate-line]', { scaleX: 1, duration, ease: 'power2.inOut' }, 0)
        .to('[data-gate-content]', { autoAlpha: 0, y: -10, duration: 0.35, ease: 'power2.in' })
        .add(() => {
          html.classList.remove('is-loading')
          onReveal()
        })
        .to('[data-gate-top]', { yPercent: -100, duration: 1.15, ease: 'expo.inOut' }, '<')
        .to('[data-gate-bottom]', { yPercent: 100, duration: 1.15, ease: 'expo.inOut' }, '<')
        .to('[data-gate-line]', { scaleY: 0, autoAlpha: 0, duration: 0.6, ease: 'power2.out' }, '<0.25')
        .add(() => setGone(true))

      // `cancelled` guards against a late start after unmount (and React StrictMode's re-run).
      let cancelled = false
      const fontsReady = document.fonts?.ready ?? Promise.resolve()
      void Promise.race([fontsReady, wait(2200)]).then(() => {
        if (!cancelled) tl.play()
      })

      return () => {
        cancelled = true
        html.classList.remove('is-loading')
      }
    },
    { scope: root },
  )

  if (gone) return null

  return (
    <div ref={root} className="fixed inset-0 z-[100]" aria-hidden="true">
      <div data-gate-top className="absolute inset-x-0 top-0 h-1/2 bg-void" />
      <div data-gate-bottom className="absolute inset-x-0 bottom-0 h-1/2 bg-void" />
      <div
        data-gate-line
        style={{ transform: 'scaleX(0)' }}
        className="absolute inset-x-0 top-1/2 h-px origin-left bg-electric shadow-[0_0_24px_2px_rgb(59_123_255/0.7)]"
      />
      <div data-gate-content className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6">
        <Logo className="h-11 w-11" />
        <p className="label-mono text-fog">{profile.siteTitle}</p>
        <p className="font-display text-[clamp(3.5rem,12vw,8rem)] leading-none font-semibold tracking-tight tabular-nums [font-stretch:118%]">
          <span ref={counter}>000</span>
        </p>
        <p className="label-mono text-fog">Initializing — {profile.name}</p>
      </div>
    </div>
  )
}
