import { useRef } from 'react'
import { Plus } from '../../components/ui/Icons'
import { Kicker } from '../../components/ui/Kicker'
import { RevealText } from '../../components/ui/RevealText'
import { sispakRoles } from '../../content/projects'
import { gsap, MQ, useGSAP } from '../../lib/gsap'

/** Admin, Technician and User — the permissions model from the project README. */
export function Roles() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('[data-role]', {
          opacity: 0,
          y: 48,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.1,
          scrollTrigger: { trigger: '[data-roles]', start: 'top 80%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} className="container-frontier py-24 md:py-32">
      <Kicker index="02.5" as="h3" id="roles-title">
        Roles &amp; access
      </Kicker>
      <RevealText
        as="p"
        className="mt-6 max-w-3xl font-display text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.03em] [font-stretch:108%]"
      >
        One system, three points of view.
      </RevealText>

      <ul data-roles="" className="mt-12 grid gap-4 md:grid-cols-3">
        {sispakRoles.map((role, i) => (
          <li
            key={role.id}
            data-role=""
            className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900/60 p-6 transition-colors duration-500 hover:border-white/20 md:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-electric/20 opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
            />
            <p className="label-mono text-fog">{String(i + 1).padStart(2, '0')}</p>
            <h4 className="mt-10 font-display text-3xl font-semibold tracking-[-0.02em] [font-stretch:115%]">
              {role.title}
            </h4>
            {role.original !== role.title ? (
              <p className="mt-1 font-serif text-lg text-mist italic" lang="id">
                {role.original}
              </p>
            ) : null}
            <ul className="mt-6 space-y-2.5 text-mist">
              {role.duties.map((duty) => (
                <li key={duty} className="flex gap-3">
                  <Plus className="mt-[0.3rem] shrink-0 text-sm text-electric-text" />
                  <span>{duty}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}
