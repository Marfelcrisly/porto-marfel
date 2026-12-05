/**
 * The frontier mark — an "M" drawn as a mountain ridge above a horizon line, with a violet star.
 * Original artwork; also used as the favicon (public/favicon.svg).
 */
export function Logo({ className = 'h-8 w-8', title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect width="64" height="64" rx="16" fill="#0b0b12" />
      <rect x="0.5" y="0.5" width="63" height="63" rx="15.5" fill="none" stroke="rgb(255 255 255 / 0.14)" />
      <path
        d="M14 43 L23.5 22 L32 35.5 L40.5 22 L50 43"
        fill="none"
        stroke="#f2f4f8"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11 50 H53" stroke="#3b7bff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="48.5" cy="15.5" r="3.4" fill="#8b5cf6" />
    </svg>
  )
}
