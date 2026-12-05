import { useCallback, useEffect, useRef } from 'react'
import { chapters, profile } from '../../content/profile'
import { gsap, MQ, useGSAP } from '../../lib/gsap'
import { useScrollTo } from '../../lib/lenis'
import { ArrowUpRight, Close } from '../ui/Icons'
import { LiveClock } from '../ui/LiveClock'
import { Logo } from '../ui/Logo'

/**
 * Full-screen navigation built on a native modal <dialog>: the page behind becomes inert, focus
 * moves into the menu and returns to the Menu button on close. The curtain animation plays in
 * both directions; the dialog only closes once the reverse has finished.
 */
export function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const scrollTo = useScrollTo()

  useGSAP(
    () => {
      const dialog = ref.current
      if (!dialog) return
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, reduced: MQ.reduced }, (context) => {
        const reduced = Boolean(context.conditions?.reduced)
        const tl = gsap.timeline({
          paused: true,
          onReverseComplete: () => {
            if (dialog.open) dialog.close()
          },
        })
        // Opacity, not autoAlpha: showModal() moves focus synchronously, and a visibility:hidden
        // dialog has nothing focusable. A closed dialog is display:none anyway. Explicit fromTo,
        // so reversing to 0 restores the hidden state.
        if (reduced) {
          tl.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.2 })
        } else {
          tl.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.01 })
            .fromTo(
              dialog,
              { clipPath: 'inset(0% 0% 100% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'expo.inOut' },
            )
            .from('[data-menu-item]', { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.05 }, '-=0.45')
            .from('[data-menu-meta]', { opacity: 0, y: 12, duration: 0.6, stagger: 0.06 }, '-=0.7')
        }
        timeline.current = tl
        // Keep the visual state in sync if the media query flips while open.
        if (dialog.open) tl.progress(1)
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const tl = timeline.current
    if (open) {
      if (!dialog.open) dialog.showModal()
      tl?.timeScale(1).play()
    } else if (dialog.open) {
      if (tl) tl.timeScale(1.6).reverse()
      else dialog.close()
    }
  }, [open])

  const go = useCallback(
    (id: string) => {
      onClose()
      // Let the curtain start lifting before the page moves underneath it.
      window.setTimeout(() => scrollTo(`#${id}`), 260)
    },
    [onClose, scrollTo],
  )

  return (
    <dialog
      ref={ref}
      id="site-menu"
      aria-label="Site menu"
      onCancel={(event) => {
        // Escape: animate out instead of closing abruptly.
        event.preventDefault()
        onClose()
      }}
      onClose={() => {
        // The browser can force-close a dialog; keep React's state in step.
        if (open) onClose()
      }}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-y-auto border-0 bg-void p-0 text-snow backdrop:bg-transparent open:flex open:flex-col"
      data-lenis-prevent=""
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_80%_90%,rgb(59_123_255/0.18),transparent_70%),radial-gradient(40%_40%_at_10%_20%,rgb(139_92_246/0.14),transparent_70%)]"
      />
      <div className="container-frontier relative flex h-16 shrink-0 items-center justify-between md:h-[4.5rem]">
        <span className="flex items-center gap-3">
          <Logo className="h-8 w-8" />
          <span className="text-sm font-semibold tracking-wide [font-stretch:110%]">{profile.name}</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          className="label-mono flex items-center gap-2.5 rounded-full border border-white/15 py-2.5 pr-4 pl-3.5 hover:border-white/40"
        >
          <Close className="text-base" />
          Close
        </button>
      </div>

      <nav aria-label="Chapters" className="container-frontier relative flex flex-1 flex-col justify-center py-10">
        <ol className="flex flex-col">
          {chapters.map((chapter) => (
            <li key={chapter.id} className="overflow-hidden border-b border-white/[0.07] last:border-b-0">
              <a
                href={`#${chapter.id}`}
                data-menu-item=""
                onClick={(event) => {
                  event.preventDefault()
                  go(chapter.id)
                }}
                className="group flex items-baseline gap-5 py-2 md:gap-8 md:py-3"
              >
                <span className="label-mono w-8 shrink-0 text-fog transition-colors group-hover:text-electric-text">
                  {chapter.index}
                </span>
                <span className="font-display text-[clamp(2.1rem,6.5vw,5.5rem)] leading-[1.02] font-semibold tracking-[-0.03em] transition-[font-stretch,color] duration-500 [font-stretch:100%] group-hover:text-electric-text group-hover:[font-stretch:125%] group-focus-visible:[font-stretch:125%]">
                  {chapter.label}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="container-frontier relative flex shrink-0 flex-wrap items-end justify-between gap-6 pb-8">
        <a
          data-menu-meta=""
          href={profile.links.github}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 text-mist hover:text-snow"
        >
          GitHub <ArrowUpRight />
        </a>
        <p data-menu-meta="" className="label-mono text-fog">
          {profile.location} · <LiveClock timeZone={profile.timeZone} /> {profile.timeZoneLabel}
        </p>
      </div>
    </dialog>
  )
}
