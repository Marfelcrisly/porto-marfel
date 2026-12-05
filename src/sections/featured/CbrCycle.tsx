import { useRef, useState } from 'react'
import { Kicker } from '../../components/ui/Kicker'
import { RevealText } from '../../components/ui/RevealText'
import { cbrCycle, type CycleStep } from '../../content/projects'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../../lib/gsap'

/** Where each step lives in the Laravel code base. */
const SOURCE: Record<CycleStep['key'], string> = {
  retrieve: 'DiagnosaController · weighted scoring',
  reuse: 'DiagnosaController · top 3 kept',
  revise: 'cbr_settings · pending_cases',
  retain: 'RetainController::approve()',
}

/** Share of the orbit drawn per active step — the last step closes the loop back to Retrieve. */
const ARC = [0.02, 0.25, 0.5, 1]

const C = 200
const R = 148
const nodes = cbrCycle.map((_, i) => {
  const angle = ((-90 + i * 90) * Math.PI) / 180
  return { x: C + R * Math.cos(angle), y: C + R * Math.sin(angle) }
})
/** Label placement around the orbit: top, right, bottom, left. */
const LABEL = [
  { dx: 0, dy: -30, anchor: 'middle' },
  { dx: 26, dy: 5, anchor: 'start' },
  { dx: 0, dy: 40, anchor: 'middle' },
  { dx: -26, dy: 5, anchor: 'end' },
] as const

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * The 4R cycle. On large screens an orbit diagram stays in view while the steps scroll past;
 * the arc advances step by step and closes the loop at Retain. Small screens get a stepper.
 */
export function CbrCycle() {
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const steps = gsap.utils.toArray<HTMLElement>('[data-cycle-step]')
      const triggers = steps.map((step, i) =>
        ScrollTrigger.create({
          trigger: step,
          start: 'top 60%',
          end: 'bottom 60%',
          onToggle: (self) => {
            if (self.isActive) setActive(i)
          },
        }),
      )
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        steps.forEach((step) => {
          gsap.from(step.querySelectorAll('[data-cycle-in]'), {
            opacity: 0,
            y: 30,
            duration: 1,
            ease: 'expo.out',
            stagger: 0.08,
            scrollTrigger: { trigger: step, start: 'top 75%', once: true },
          })
        })
      })
      return () => {
        triggers.forEach((trigger) => trigger.kill())
        mm.revert()
      }
    },
    { scope: root },
  )

  const arc = ARC[active] ?? 0
  const activeStep = cbrCycle[active]

  return (
    <div ref={root} className="container-frontier py-24 md:py-32">
      <div className="max-w-3xl">
        <Kicker index="02.2" as="h3" id="cycle-title">
          How it reasons
        </Kicker>
        <RevealText
          as="p"
          className="mt-6 font-display text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.03em] [font-stretch:108%]"
        >
          Four steps. One loop that learns.
        </RevealText>
      </div>

      <div className="mt-12 grid gap-10 lg:mt-4 lg:grid-cols-12 lg:gap-16">
        {/* Orbit — decorative mirror of the active step. */}
        <div className="hidden lg:col-span-6 lg:block">
          <div className="sticky top-0 flex h-svh items-center">
            <svg viewBox="-90 -20 580 460" className="w-full max-w-[36rem]" aria-hidden="true">
              <defs>
                <linearGradient id="cycle-arc" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3b7bff" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
              <circle cx={C} cy={C} r={R} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="1" />
              <circle cx={C} cy={C} r={R - 34} fill="none" stroke="rgb(255 255 255 / 0.05)" strokeDasharray="2 6" />
              <circle
                cx={C}
                cy={C}
                r={R}
                fill="none"
                stroke="url(#cycle-arc)"
                strokeWidth="2.5"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={1 - arc}
                transform={`rotate(-90 ${C} ${C})`}
                className="transition-[stroke-dashoffset] duration-1000 ease-out-expo"
              />
              {cbrCycle.map((step, i) => {
                const node = nodes[i]
                const label = LABEL[i]
                if (!node || !label) return null
                const reached = i <= active
                return (
                  <g key={step.key}>
                    {i === active ? (
                      <circle cx={node.x} cy={node.y} r="20" fill="rgb(59 123 255 / 0.16)" />
                    ) : null}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="9"
                      fill={reached ? '#3b7bff' : '#030305'}
                      stroke={reached ? '#7ea6ff' : 'rgb(255 255 255 / 0.3)'}
                      strokeWidth="1.5"
                      className="transition-[fill,stroke] duration-500"
                    />
                    <text
                      x={node.x + label.dx}
                      y={node.y + label.dy}
                      textAnchor={label.anchor}
                      className={`font-mono text-[13px] tracking-[0.14em] uppercase transition-[fill] duration-500 ${
                        i === active ? 'fill-snow' : 'fill-fog'
                      }`}
                    >
                      {step.label}
                    </text>
                  </g>
                )
              })}
              <text x={C} y={C - 8} textAnchor="middle" className="fill-snow font-display text-[64px] font-bold">
                {pad(active + 1)}
              </text>
              <text
                x={C}
                y={C + 28}
                textAnchor="middle"
                className="fill-electric-text font-mono text-[12px] tracking-[0.2em] uppercase"
              >
                {activeStep?.label}
              </text>
            </svg>
          </div>
        </div>

        {/* Steps */}
        <ol className="relative lg:col-span-6">
          <span aria-hidden="true" className="absolute top-3 bottom-3 left-[0.9rem] w-px bg-white/10 lg:hidden" />
          {cbrCycle.map((step, i) => (
            <li
              key={step.key}
              data-cycle-step=""
              aria-current={i === active ? 'step' : undefined}
              className="relative flex flex-col justify-center pb-14 pl-12 last:pb-0 lg:min-h-[78svh] lg:pb-0 lg:pl-0"
            >
              <span
                aria-hidden="true"
                className={`absolute top-1 left-0 flex h-[1.85rem] w-[1.85rem] items-center justify-center rounded-full border text-[0.65rem] font-semibold transition-colors duration-500 lg:hidden ${
                  i <= active ? 'border-electric-text bg-electric text-white' : 'border-white/25 bg-void text-fog'
                }`}
              >
                {i + 1}
              </span>
              <p data-cycle-in="" className="label-mono text-electric-text">
                {pad(i + 1)} — <span className="text-fog normal-case">{SOURCE[step.key]}</span>
              </p>
              <h4
                data-cycle-in=""
                className="mt-4 font-display text-[clamp(2.4rem,5vw,4.75rem)] leading-none font-semibold tracking-[-0.035em] [font-stretch:118%]"
              >
                {step.label}
              </h4>
              <p data-cycle-in="" className="mt-5 max-w-md text-lg text-mist">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
