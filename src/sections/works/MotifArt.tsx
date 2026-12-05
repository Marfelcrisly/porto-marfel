import { useId, type JSX } from 'react'
import type { Work } from '../../content/projects'

/* Generative, original cover art — one abstract motif per project. Purely decorative. */

const BLUE = '#3b7bff'
const BLUE_SOFT = '#7ea6ff'
const VIOLET = '#8b5cf6'
const VIOLET_SOFT = '#b49bff'
const SNOW = '#f2f4f8'

/** Small deterministic PRNG so the art is identical on every render. */
function prng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function Clusters() {
  const rand = prng(11)
  const centers = [
    { x: 92, y: 118, color: BLUE },
    { x: 196, y: 70, color: VIOLET_SOFT },
    { x: 236, y: 146, color: SNOW },
  ]
  return (
    <g>
      {centers.flatMap((center, c) =>
        Array.from({ length: 34 }, (_, i) => {
          const angle = rand() * Math.PI * 2
          const radius = Math.sqrt(rand()) * 34
          return (
            <circle
              key={`${c}-${i}`}
              cx={center.x + Math.cos(angle) * radius * 1.25}
              cy={center.y + Math.sin(angle) * radius * 0.85}
              r={1.6 + rand() * 1.4}
              fill={center.color}
              opacity={0.45 + rand() * 0.5}
            />
          )
        }),
      )}
      {centers.map((center) => (
        <g key={`${center.x}`} stroke={SNOW} strokeWidth="1.5" strokeLinecap="round">
          <path d={`M${center.x - 6} ${center.y}h12M${center.x} ${center.y - 6}v12`} />
        </g>
      ))}
    </g>
  )
}

function Ledger({ card }: { card: string }) {
  const rows = [0.72, 0.45, 0.86, 0.38, 0.6]
  return (
    <g>
      <rect x="44" y="30" width="232" height="58" rx="10" fill={`url(#${card})`} />
      <rect x="60" y="46" width="54" height="5" rx="2.5" fill={SNOW} opacity="0.55" />
      <rect x="60" y="60" width="112" height="12" rx="4" fill={SNOW} />
      <circle cx="252" cy="59" r="9" fill="none" stroke={SNOW} strokeOpacity="0.6" strokeWidth="1.5" />
      {rows.map((width, i) => (
        <g key={i} transform={`translate(44 ${104 + i * 16})`}>
          <circle cx="5" cy="4" r="4" fill={i % 2 ? VIOLET : BLUE} opacity="0.9" />
          <rect x="16" y="1.5" width={150 * width} height="5" rx="2.5" fill={SNOW} opacity="0.32" />
          <rect x={232 - 40 * width} y="1.5" width={40 * width} height="5" rx="2.5" fill={i % 2 ? VIOLET_SOFT : BLUE_SOFT} />
        </g>
      ))}
    </g>
  )
}

function Assistant() {
  return (
    <g>
      <rect x="40" y="38" width="150" height="34" rx="14" fill={SNOW} opacity="0.1" />
      <rect x="54" y="51" width="96" height="6" rx="3" fill={SNOW} opacity="0.45" />
      <rect x="120" y="86" width="160" height="46" rx="14" fill={BLUE} />
      <rect x="136" y="99" width="110" height="6" rx="3" fill={SNOW} opacity="0.85" />
      <rect x="136" y="112" width="72" height="6" rx="3" fill={SNOW} opacity="0.6" />
      <rect x="40" y="146" width="104" height="26" rx="13" fill={SNOW} opacity="0.1" />
      <circle cx="58" cy="159" r="2.5" fill={SNOW} opacity="0.7" />
      <circle cx="68" cy="159" r="2.5" fill={SNOW} opacity="0.5" />
      <circle cx="78" cy="159" r="2.5" fill={SNOW} opacity="0.3" />
      <path
        d="M262 40c2 10 6 14 16 16-10 2-14 6-16 16-2-10-6-14-16-16 10-2 14-6 16-16Z"
        fill={VIOLET_SOFT}
      />
    </g>
  )
}

function Graph() {
  const nodes = [
    [70, 60],
    [130, 120],
    [92, 160],
    [196, 70],
    [214, 150],
    [262, 104],
    [150, 40],
  ] as const
  const edges = [
    [0, 1],
    [1, 2],
    [1, 3],
    [3, 5],
    [1, 4],
    [4, 5],
    [0, 6],
    [6, 3],
  ] as const
  return (
    <g>
      {edges.map(([a, b]) => {
        const from = nodes[a]
        const to = nodes[b]
        if (!from || !to) return null
        return <line key={`${a}-${b}`} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={SNOW} strokeOpacity="0.25" />
      })}
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 1 ? 9 : 5} fill={i === 1 ? BLUE : '#12121c'} stroke={i === 1 ? BLUE_SOFT : SNOW} strokeOpacity={i === 1 ? 1 : 0.5} strokeWidth="1.5" />
      ))}
      <circle cx="130" cy="120" r="22" fill="none" stroke={BLUE_SOFT} strokeOpacity="0.5" strokeDasharray="3 5" />
      <circle cx="262" cy="104" r="6" fill={VIOLET} />
    </g>
  )
}

function Grid() {
  const cols = [44, 118, 192]
  return (
    <g>
      <rect x="36" y="34" width="248" height="134" rx="10" fill="none" stroke={SNOW} strokeOpacity="0.2" />
      <rect x="36" y="34" width="248" height="24" rx="10" fill={SNOW} opacity="0.06" />
      {[0, 1, 2, 3].map((row) => (
        <g key={row} transform={`translate(0 ${70 + row * 24})`}>
          <rect x="36" y="-8" width="248" height="24" fill={row === 1 ? BLUE : 'transparent'} opacity={row === 1 ? 0.18 : 1} />
          {cols.map((x, c) => (
            <rect
              key={c}
              x={x + 4}
              y="1"
              width={c === 0 ? 46 : c === 1 ? 58 : 30}
              height="5"
              rx="2.5"
              fill={row === 1 ? BLUE_SOFT : SNOW}
              opacity={row === 1 ? 0.95 : 0.3}
            />
          ))}
          <circle cx="262" cy="3.5" r="4" fill="none" stroke={SNOW} strokeOpacity="0.4" />
        </g>
      ))}
      <circle cx="268" cy="168" r="15" fill={VIOLET} />
      <path d="M268 161v14M261 168h14" stroke={SNOW} strokeWidth="2" strokeLinecap="round" />
    </g>
  )
}

function Terminal() {
  const lines = [0.5, 0.78, 0.36, 0.64]
  return (
    <g>
      <rect x="36" y="30" width="248" height="142" rx="10" fill="#0b0b12" stroke={SNOW} strokeOpacity="0.18" />
      <circle cx="54" cy="46" r="4" fill={SNOW} opacity="0.25" />
      <circle cx="68" cy="46" r="4" fill={SNOW} opacity="0.25" />
      <circle cx="82" cy="46" r="4" fill={SNOW} opacity="0.25" />
      {lines.map((width, i) => (
        <g key={i} transform={`translate(54 ${72 + i * 20})`}>
          <path d="M0 0l6 4-6 4" fill="none" stroke={i % 2 ? VIOLET_SOFT : BLUE_SOFT} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="14" y="1.5" width={190 * width} height="5" rx="2.5" fill={SNOW} opacity={i % 2 ? 0.55 : 0.3} />
        </g>
      ))}
      <path d="M54 154l6 4-6 4" fill="none" stroke={BLUE_SOFT} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="68" y="151" width="9" height="13" fill={SNOW} className="motion-safe:animate-pulse" />
    </g>
  )
}

const MOTIFS: Record<Work['motif'], (props: { card: string }) => JSX.Element> = {
  clusters: Clusters,
  ledger: Ledger,
  assistant: Assistant,
  graph: Graph,
  grid: Grid,
  terminal: Terminal,
}

export function MotifArt({ motif, className = '' }: { motif: Work['motif']; className?: string }) {
  const Motif = MOTIFS[motif]
  // Unique ids per instance: several covers can be on the page at once.
  const uid = `motif${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <svg viewBox="0 0 320 200" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-bg`} cx="30%" cy="20%" r="95%">
          <stop offset="0%" stopColor="#1a1a2e" />
          <stop offset="60%" stopColor="#0b0b12" />
          <stop offset="100%" stopColor="#08080d" />
        </radialGradient>
        <linearGradient id={`${uid}-card`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={BLUE} />
          <stop offset="100%" stopColor={VIOLET} />
        </linearGradient>
        <pattern id={`${uid}-dots`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.8" fill={SNOW} opacity="0.08" />
        </pattern>
      </defs>
      <rect width="320" height="200" fill={`url(#${uid}-bg)`} />
      <rect width="320" height="200" fill={`url(#${uid}-dots)`} />
      <Motif card={`${uid}-card`} />
    </svg>
  )
}
