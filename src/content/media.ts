/** Responsive image helpers for assets processed into `src/assets/**` (WebP, 960w + 1600w). */

export interface ResponsiveImage {
  readonly src: string
  readonly srcSet?: string
  readonly width: number
  readonly height: number
  readonly alt: string
}

const sispakFiles = import.meta.glob<string>('../assets/sispak/*.webp', {
  eager: true,
  import: 'default',
})

/** Intrinsic heights of the 1600px-wide exports (screens are cropped from the original PNGs). */
const SISPAK_HEIGHTS: Readonly<Record<string, number>> = {
  login: 766,
  diagnosis: 759,
  history: 766,
  retain: 767,
  evaluation: 766,
  'dashboard-admin': 766,
  'dashboard-technician': 766,
  'dashboard-user': 760,
  symptoms: 764,
  faults: 766,
}

export function sispakShot(slug: string, alt: string): ResponsiveImage {
  const large = sispakFiles[`../assets/sispak/${slug}-1600.webp`]
  const small = sispakFiles[`../assets/sispak/${slug}-960.webp`]
  const height = SISPAK_HEIGHTS[slug]
  if (!large || !small || !height) throw new Error(`Missing Sispak screenshot: ${slug}`)
  return { src: large, srcSet: `${small} 960w, ${large} 1600w`, width: 1600, height, alt }
}
