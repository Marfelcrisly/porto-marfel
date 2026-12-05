/**
 * Personal profile. Facts are sourced from github.com/Marfelcrisly/marfelcrisly (profile README)
 * and the public repositories. Edit this file to update copy or contact links.
 */

/** Evaluated once when the bundle loads; used for copyright lines. */
export const CURRENT_YEAR = new Date().getFullYear()

export interface ProfileLinks {
  readonly github: string
  /** Set to your public address (e.g. "hello@example.com") to show an email call-to-action. */
  readonly email: string | null
  /** Optional LinkedIn profile URL. */
  readonly linkedin: string | null
}

export const profile = {
  name: 'Marfel Crisly',
  firstName: 'Marfel',
  lastName: 'Crisly',
  role: 'Front-End Developer',
  focus: 'Data Analytics & AI Enthusiast',
  siteTitle: 'The Digital Frontier',
  location: 'Indonesia',
  timeZone: 'Asia/Jakarta',
  timeZoneLabel: 'WIB · UTC+7',
  /** One-line positioning used in the hero. */
  headline: 'Front-end craft, Laravel architecture, and a practice in data & AI.',
  links: {
    github: 'https://github.com/Marfelcrisly',
    email: null,
    linkedin: null,
  } satisfies ProfileLinks as ProfileLinks,
} as const

/**
 * Manifesto — a faithful English rendering of the profile README bio:
 * a strong front-end foundation (React), solid back-end architecture (PHP & Laravel),
 * bridging system logic with user experience, plus a deep interest and practical skill in
 * data analytics and AI. `em` segments are highlighted during the scroll reveal.
 */
export const manifesto: ReadonlyArray<{ text: string; em?: boolean }> = [
  { text: 'I build at the frontier where' },
  { text: 'system logic', em: true },
  { text: 'meets' },
  { text: 'human experience', em: true },
  {
    text: '— grounded in front-end React, backed by a solid understanding of back-end architecture in PHP & Laravel, and driven by a deep interest and practical skill in',
  },
  { text: 'data analytics', em: true },
  { text: 'and' },
  { text: 'artificial intelligence.', em: true },
]

export interface Chapter {
  readonly id: string
  readonly index: string
  readonly label: string
}

/** Page chapters, in scroll order. Used by the header menu and the chapter rail. */
export const chapters: readonly Chapter[] = [
  { id: 'top', index: '00', label: 'Frontier' },
  { id: 'about', index: '01', label: 'Manifesto' },
  { id: 'featured', index: '02', label: 'Sispak CBR' },
  { id: 'works', index: '03', label: 'Works' },
  { id: 'capabilities', index: '04', label: 'Capabilities' },
  { id: 'credentials', index: '05', label: 'Credentials' },
  { id: 'contact', index: '06', label: 'Contact' },
]
