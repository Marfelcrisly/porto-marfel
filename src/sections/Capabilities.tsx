import { Fragment, useRef } from 'react'
import { SectionHeading } from '../components/ui/SectionHeading'
import { marqueeRows, provenIn, skillGroups } from '../content/skills'
import { gsap, MQ, useGSAP } from '../lib/gsap'

/** Each marquee row repeats its words so the strip still fills the screen while it travels. */
const REPEAT = 3

function Spark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="mx-[0.35em] inline-block h-[0.32em] w-[0.32em] align-middle">
      <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12Z" fill="currentColor" />
    </svg>
  )
}

/**
 * Chapter 04 — capabilities. Two giant word strips glide in opposite directions, driven by
 * scroll (never autoplay). Below: the skill groups from the GitHub profile, and tools that
 * appear in the public project code.
 */
export function Capabilities() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>('[data-marquee]').forEach((row, i) => {
          const leftward = i % 2 === 0
          gsap.fromTo(
            row,
            { xPercent: leftward ? 0 : -22 },
            {
              xPercent: leftward ? -22 : 0,
              ease: 'none',
              scrollTrigger: { trigger: '[data-marquees]', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
            },
          )
        })
        gsap.from('[data-skill-group]', {
          opacity: 0,
          y: 40,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-skill-groups]', start: 'top 82%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="capabilities" aria-labelledby="capabilities-title" className="relative py-28 md:py-40">
      <div className="container-frontier">
        <SectionHeading
          index="04"
          kicker="Capabilities"
          titleId="capabilities-title"
          title={
            <>
              Tools of the <span className="font-serif font-normal italic">trade</span>
            </>
          }
          aside={<p>A front-end core, a back-end spine, and a growing practice in data and AI.</p>}
        />
      </div>

      <div data-marquees="" aria-hidden="true" className="mt-16 overflow-hidden py-4 select-none md:mt-24">
        {marqueeRows.map((words, row) => (
          <div
            key={row}
            data-marquee=""
            className={`flex w-max font-display text-[clamp(3rem,9vw,8.5rem)] leading-[1.08] font-bold tracking-[-0.03em] whitespace-nowrap uppercase [font-stretch:118%] ${
              row % 2 === 0 ? 'text-snow' : 'text-outline'
            }`}
          >
            {Array.from({ length: REPEAT }, (_, copy) => (
              <span key={copy} className="flex items-center">
                {words.map((word) => (
                  <Fragment key={word}>
                    <span>{word}</span>
                    <span className={row % 2 === 0 ? 'text-electric' : 'text-violet'}>
                      <Spark />
                    </span>
                  </Fragment>
                ))}
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className="container-frontier mt-16 md:mt-24">
        <ul data-skill-groups="" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {skillGroups.map((group, i) => (
            <li
              key={group.id}
              data-skill-group=""
              className="flex flex-col rounded-3xl border border-white/[0.08] bg-ink-900/60 p-6 md:p-7"
            >
              <p className="label-mono text-fog">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-8 text-xl font-semibold [font-stretch:112%]">{group.title}</h3>
              <p className="mt-2 text-sm text-mist">{group.blurb}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${group.title} skills`}>
                {group.items.map((item) => (
                  <li key={item} className="chip text-snow">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className="mt-16 grid gap-8 md:mt-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h3 className="label-mono text-fog">Also in the code</h3>
            <p className="mt-4 max-w-sm text-mist">
              Libraries and frameworks that ship in my public projects, and where to find them.
            </p>
          </div>
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {provenIn.map((tool) => (
              <li
                key={tool.name}
                className="flex items-baseline justify-between gap-4 border-b border-white/[0.07] py-3 text-sm"
              >
                <span className="text-snow">{tool.name}</span>
                <span className="text-right text-fog">{tool.project}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
