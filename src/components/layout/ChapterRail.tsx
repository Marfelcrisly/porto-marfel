import { useEffect, useRef, useState } from 'react'
import { chapters } from '../../content/profile'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { useScrollTo } from '../../lib/lenis'

/**
 * Chapter navigation: a vertical rail on desktop and a thin progress line across the top
 * on every screen size. The active chapter is the one crossing the middle of the viewport.
 */
export function ChapterRail() {
  const [active, setActive] = useState(chapters[0]?.id ?? 'top')
  const progressRef = useRef<HTMLDivElement>(null)
  const scrollTo = useScrollTo()
  const activeChapter = chapters.find((chapter) => chapter.id === active)

  useEffect(() => {
    const sections = chapters
      .map((chapter) => document.getElementById(chapter.id))
      .filter((el): el is HTMLElement => el !== null)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useGSAP(() => {
    const bar = progressRef.current
    if (!bar) return
    const setScale = gsap.quickSetter(bar, 'scaleX')
    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => setScale(self.progress),
    })
    return () => trigger.kill()
  })

  return (
    <>
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[55] h-[2px]">
        <div
          ref={progressRef}
          style={{ transform: 'scaleX(0)' }}
          className="h-full origin-left bg-gradient-to-r from-electric via-electric to-violet"
        />
      </div>

      <nav aria-label="Chapter rail" className="fixed top-1/2 right-2 z-40 hidden -translate-y-1/2 xl:block">
        {/* Slim enough to live in the page margin; the dark, blurred backing keeps it legible
            when full-bleed images or giant type pass underneath. */}
        <div className="flex w-9 flex-col items-center gap-2.5 rounded-full border border-white/[0.06] bg-void/60 py-3.5 backdrop-blur-md">
          <span aria-hidden="true" className="label-mono text-[0.625rem] text-snow tabular-nums">
            {activeChapter?.index}
          </span>
          <ol className="flex flex-col items-center">
            {chapters.map((chapter) => {
              const isActive = chapter.id === active
              return (
                <li key={chapter.id}>
                  <a
                    href={`#${chapter.id}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={(event) => {
                      event.preventDefault()
                      scrollTo(`#${chapter.id}`)
                    }}
                    className="group relative flex h-6 w-9 items-center justify-center"
                  >
                    <span className="label-mono pointer-events-none absolute right-full mr-3 flex translate-x-1 items-center gap-2 rounded-full border border-white/10 bg-ink-800/90 px-2.5 py-1 text-[0.625rem] whitespace-nowrap text-snow opacity-0 backdrop-blur transition-[opacity,translate] duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                      <span className="text-electric-text">{chapter.index}</span>
                      {chapter.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-px transition-all duration-500 ${
                        isActive ? 'w-4 bg-electric' : 'w-2 bg-white/35 group-hover:w-3 group-hover:bg-white/70'
                      }`}
                    />
                  </a>
                </li>
              )
            })}
          </ol>
        </div>
      </nav>
    </>
  )
}
