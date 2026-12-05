import type { ReactNode } from 'react'

/** Mono label with an index, e.g. "02.3 — Try the engine". */
export function Kicker({
  index,
  children,
  as: Tag = 'p',
  id,
  className = '',
}: {
  index: string
  children: ReactNode
  as?: 'p' | 'h2' | 'h3'
  id?: string
  className?: string
}) {
  return (
    <Tag id={id} className={`label-mono flex items-center gap-3 text-fog ${className}`}>
      <span className="text-electric-text">{index}</span>
      <span aria-hidden="true" className="h-px w-8 bg-white/20" />
      {children}
    </Tag>
  )
}
