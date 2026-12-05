import type { ReactNode } from 'react'
import { RevealText } from './RevealText'

/** Chapter kicker ("02 — Featured project") + a large display title that reveals by line. */
export function SectionHeading({
  index,
  kicker,
  title,
  titleId,
  aside,
  className = '',
}: {
  index: string
  kicker: string
  title: ReactNode
  titleId: string
  aside?: ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-5xl">
        <p className="label-mono mb-5 flex items-center gap-3 text-fog">
          <span className="text-electric-text">{index}</span>
          <span aria-hidden="true" className="h-px w-8 bg-white/20" />
          {kicker}
        </p>
        <RevealText
          as="h2"
          id={titleId}
          className="font-display text-[clamp(2.4rem,6.4vw,6rem)] leading-[0.95] font-semibold tracking-[-0.035em] [font-stretch:112%]"
        >
          {title}
        </RevealText>
      </div>
      {aside ? <div className="max-w-sm text-mist md:pb-2">{aside}</div> : null}
    </div>
  )
}
