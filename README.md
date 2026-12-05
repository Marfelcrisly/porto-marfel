# MARFEL CRISLY — THE DIGITAL FRONTIER

Immersive Cinematic Personal Portfolio

A scroll-driven, cinematic portfolio for Marfel Crisly — Front-End Developer and Data Analytics &
AI enthusiast. The story flies over a dotted frontier toward a glowing horizon, then lands on the
centrepiece: **Sispak CBR**, a Laravel expert system that diagnoses laptop faults with Case-Based
Reasoning — explained, visualised and runnable right in the page.

Original visual identity: black, white, electric blue (`#3b7bff`) and a subtle violet (`#8b5cf6`).
All artwork (logo, frontier terrain, project motifs, laptop) is original; screenshots come from
the projects themselves.

## The experience

| Chapter | What happens |
| --- | --- |
| **00 · Frontier** | A canvas terrain of dots flies toward a horizon that splits the name in two. The name rises letter by letter while it stretches along the variable font's width axis; scrolling "dives" the camera into the field. |
| **01 · Manifesto** | The bio reads itself as you scroll, word by word. |
| **02 · Sispak CBR** | The featured project: a CSS-3D laptop opens and walks through the real app, the 4R cycle (Retrieve → Reuse → Revise → Retain), the weighted hybrid similarity formula replayed on a real record, a **live diagnosis engine** running the app's scoring on its seeded knowledge base, the three roles, a horizontal screen gallery with a lightbox, and the stack. |
| **03 · Works** | An expandable index of other public projects, with pointer-following previews and an accuracy chart (with a table view). |
| **04 · Capabilities** | Scroll-driven type strips, skill groups, and libraries that ship in the public code. |
| **05 · Credentials** | A self-drawing timeline; every certificate links to its issuer's verification page. |
| **06 · Contact** | The closing horizon, with the name returning as a wordmark. |

## Tech stack

- **React 19** + **TypeScript** (strict) on **Vite 8**
- **Tailwind CSS v4**: a CSS-first theme (`@theme` tokens) in `src/styles/index.css`
- **GSAP 3**: ScrollTrigger, SplitText, `gsap.matchMedia`, via `@gsap/react`'s `useGSAP`
- **Lenis** smooth scrolling, driven by the GSAP ticker
- **Vitest** for the CBR engine, **oxlint** for linting (including React and jsx-a11y rules)
- Self-hosted variable fonts via Fontsource: Archivo (width axis 62–125), Instrument Serif and Geist Mono

## Getting started

Requires Node.js 20.19 or newer (`.nvmrc` pins 22).

```bash
npm install
```

```bash
npm run dev
```

| Script | Does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript project build, no emit |
| `npm run lint` | oxlint (silent when clean) |
| `npm run test` | Unit tests (the CBR scoring) |
| `npm run test:watch` | Unit tests in watch mode |
| `npm run check` | Type-check, lint, test and build in one go |

## Project structure

```text
src/
├─ main.tsx                entry: global styles and the React root
├─ App.tsx                 page composition, intro state, menu state, deep links
├─ content/                every word and number on the page (typed data, no JSX)
│  ├─ profile.ts           name, role, links, manifesto, chapter list
│  ├─ projects.ts          Sispak CBR story, screens, roles, specs, other works
│  ├─ sispak-kb.ts         Sispak CBR knowledge base (symptoms, faults, weighted cases)
│  ├─ skills.ts            skill groups and libraries found in the public repositories
│  ├─ credentials.ts       certificates with verification links
│  └─ media.ts             responsive image helpers
├─ lib/
│  ├─ cbr.ts               the CBR scoring, ported from the Laravel app (+ cbr.test.ts)
│  ├─ gsap.ts              GSAP setup and shared media queries
│  └─ lenis.ts             smooth-scroll store, useLenis and useScrollTo
├─ components/
│  ├─ canvas/              the frontier terrain renderer (plain Canvas 2D)
│  ├─ layout/              preloader, header, menu, chapter rail, cursor, footer
│  ├─ motion/              smooth scroll and intro context
│  └─ ui/                  kinetic type, line reveals, headings, icons, logo…
├─ hooks/                  media-query hooks (reduced motion, desktop, fine pointer)
├─ sections/               one component per chapter; featured/ and works/ hold the bigger ones
├─ assets/                 WebP screenshots (960w + 1600w) and project figures
└─ styles/index.css        theme tokens, base styles, utilities
public/                    favicon, social image, robots.txt
```

## Editing content

All copy and data live in `src/content/`, so most edits never touch a component.

- **Contact links:** `profile.links` in `src/content/profile.ts`. Set `email` and/or `linkedin` and
  their buttons appear in the contact section; leave them `null` to hide them.
- **Projects:** `works` in `src/content/projects.ts`. Each entry has a summary, highlights, stack,
  an optional figure or metrics, and a motif for its generated cover art.
- **Credentials:** `src/content/credentials.ts`. They are sorted by date automatically.
- **Sispak screenshots:** export each screen as `<slug>-960.webp` and `<slug>-1600.webp` into
  `src/assets/sispak/`, add its height to `SISPAK_HEIGHTS` in `media.ts`, and register it in
  `projects.ts`. Vite fingerprints the files at build time.

The content is sourced from the public GitHub profile and repositories. Accuracy figures are the
ones reported in each project's README. The engine demo uses the knowledge base seeded by the Sispak
CBR repository (`MasterDataSeeder.php`) and the same weighted hybrid similarity as its
`DiagnosaController`. Keep new content equally factual.

## Motion, accessibility and performance

- **Reduced motion is a first-class layout.** With `prefers-reduced-motion: reduce` there is no
  smooth scrolling, no sticky scroll scenes and no reveals: every chapter renders static and
  complete.
- **Scroll scenes use CSS `position: sticky`** inside tall tracks, with ScrollTrigger only
  scrubbing timelines. Nothing switches to `position: fixed`, so pinned scenes cause no layout
  shift and stay still on the compositor. Scroll-driven motion uses transforms and opacity.
- **Reveals use opacity, not visibility**, so content that has not been revealed yet stays in the
  accessibility tree and reachable by keyboard. Focusable elements carry a scroll margin so keyboard
  focus lands clear of the fixed header and the bottom edge.
- **Split text stays readable.** Animated letters and lines are `aria-hidden`; a visually hidden
  copy carries the real text.
- **Native `<dialog>`** for the menu and the lightbox (focus handling, Escape, inert page). There is
  also a skip link, `aria-live` engine results, `aria-pressed` toggles and table views for every
  chart.
- **Mobile gets lighter scenes:** no sticky stages, a native swipe gallery, and a floating verdict
  bar in the engine demo that jumps to the full results.
- The canvas renders only while visible and caps its pixel ratio. Images are responsive WebP
  with intrinsic sizes, and fonts are self-hosted.

## Deployment

The live site is published to GitHub Pages at <https://marfelcrisly.github.io/porto-marfel/>.
`.github/workflows/deploy.yml` type-checks, lints, tests and builds on every push to `main`, then
publishes `dist/`. One-time setup: **Settings → Pages → Source: GitHub Actions**.

`npm run build` produces a plain static site, so `dist/` can also be hosted anywhere else (Netlify,
Vercel, any static server). Asset paths are relative (`base: './'`), so the build works from a
sub-path too.

Social previews use `public/og-image.png` (1200×630). `og:image`, `og:url` and the canonical link in
`index.html` point at the GitHub Pages address; update them if the site moves to another domain.
