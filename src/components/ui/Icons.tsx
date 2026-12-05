import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const

export const ArrowUpRight = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" {...props}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

export const ArrowRight = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" {...props}>
    <path d="M4 12h16M14 6l6 6-6 6" />
  </svg>
)

export const ArrowDown = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" {...props}>
    <path d="M12 4v16M6 14l6 6 6-6" />
  </svg>
)

export const Plus = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" {...props}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const Close = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const Check = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" strokeWidth={2.2} {...props}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

/** Warning triangle — paired with a text label wherever status is shown. */
export const Alert = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" strokeWidth={2} {...props}>
    <path d="M12 3.5 21.5 20h-19L12 3.5Z" />
    <path d="M12 10v4.5M12 17.3v.2" />
  </svg>
)

export const Github = (props: IconProps) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden focusable={false} {...props}>
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
)

export const Mail = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </svg>
)

export const Search = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" {...props}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
)

export const ChevronLeft = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" {...props}>
    <path d="m15 5-7 7 7 7" />
  </svg>
)

export const ChevronRight = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" {...props}>
    <path d="m9 5 7 7-7 7" />
  </svg>
)

export const Expand = (props: IconProps) => (
  <svg {...base} width="1em" height="1em" {...props}>
    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
  </svg>
)
