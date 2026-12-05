import { useId, useRef, useState } from 'react'
import type { Work } from '../../content/projects'
import { gsap, MQ, useGSAP } from '../../lib/gsap'

type Metrics = NonNullable<Work['metrics']>

const TICKS = [0, 25, 50, 75, 100]

/**
 * Emphasis bar chart: one measure (test accuracy) across models, with the best model in the
 * accent and the rest neutral. A single series, so no legend — the caption names it. Values and
 * details are labelled directly; hovering a bar repeats them in a tooltip, and the table view
 * carries the same data.
 */
export function AccuracyChart({ metrics }: { metrics: Metrics }) {
  const root = useRef<HTMLElement>(null)
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const [active, setActive] = useState<number | null>(null)
  const ids = useId()
  const best = Math.max(...metrics.items.map((item) => item.value))

  useGSAP(
    () => {
      if (view !== 'chart') return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('[data-bar]', {
          width: 0,
          duration: 1.3,
          ease: 'expo.out',
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: 'top 85%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [view] },
  )

  return (
    <figure ref={root} aria-labelledby={`${ids}-caption`} className="rounded-2xl border border-white/[0.08] p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <figcaption id={`${ids}-caption`}>
          <p className="text-sm font-semibold">Test-set accuracy by model ({metrics.unit})</p>
          <p className="mt-1 text-xs text-fog">{metrics.caption} · best model highlighted</p>
        </figcaption>
        <fieldset className="flex shrink-0 rounded-full border border-white/10 p-1">
          <legend className="sr-only">Chart view</legend>
          {(['chart', 'table'] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className={`label-mono rounded-full px-2.5 py-1 capitalize transition-colors ${
                view === option ? 'bg-snow text-void' : 'text-mist hover:text-snow'
              }`}
            >
              {option}
            </button>
          ))}
        </fieldset>
      </div>

      {view === 'chart' ? (
        <div className="mt-6">
          <ul className="space-y-4">
            {metrics.items.map((item, i) => {
              const highlight = item.value === best
              return (
                <li key={item.label} className="grid gap-1.5 sm:grid-cols-[9.5rem_1fr] sm:items-center sm:gap-4">
                  <span className="text-sm leading-tight text-mist">
                    {item.label}
                    <span className="mt-0.5 block text-xs text-fog">{item.detail}</span>
                  </span>
                  <div
                    onPointerEnter={() => setActive(i)}
                    onPointerLeave={() => setActive(null)}
                    className="relative flex h-8 items-center"
                  >
                    {/* Hairline grid */}
                    {TICKS.map((tick) => (
                      <span
                        key={tick}
                        aria-hidden="true"
                        className={`absolute inset-y-0 w-px ${tick === 0 ? 'bg-white/30' : 'bg-white/[0.08]'}`}
                        style={{ left: `${tick}%` }}
                      />
                    ))}
                    <span
                      data-bar=""
                      aria-hidden="true"
                      className={`relative h-5 rounded-r-[4px] ${highlight ? 'bg-electric' : 'bg-white/30'}`}
                      style={{ width: `${item.value}%` }}
                    />
                    <span className="relative ml-2.5 text-sm font-semibold text-snow">
                      {item.value}
                      {metrics.unit}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-full left-0 z-10 mb-2 rounded-lg border border-white/10 bg-ink-700 px-3 py-2 text-xs whitespace-nowrap text-snow shadow-xl transition-opacity duration-200 ${
                        active === i ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{ left: `min(${item.value}%, calc(100% - 12rem))` }}
                    >
                      <span className="font-semibold">{item.label}</span> · {item.value}
                      {metrics.unit}
                      <span className="mt-0.5 block text-mist">{item.detail}</span>
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
          <div aria-hidden="true" className="mt-2 grid sm:grid-cols-[9.5rem_1fr] sm:gap-4">
            <span />
            <div className="relative h-4">
              {TICKS.map((tick) => (
                <span
                  key={tick}
                  className="label-mono absolute -translate-x-1/2 text-[0.625rem] text-fog"
                  style={{ left: `${tick}%` }}
                >
                  {tick}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Test-set accuracy by model</caption>
            <thead className="label-mono text-fog">
              <tr>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Model
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  Accuracy
                </th>
                <th scope="col" className="py-2 font-normal">
                  Detail
                </th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {metrics.items.map((item) => (
                <tr key={item.label} className="border-t border-white/[0.07]">
                  <th scope="row" className="py-2.5 pr-3 font-normal text-snow">
                    {item.label}
                  </th>
                  <td className="py-2.5 pr-3 text-right font-semibold">
                    {item.value}
                    {metrics.unit}
                  </td>
                  <td className="py-2.5 text-mist">{item.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </figure>
  )
}
