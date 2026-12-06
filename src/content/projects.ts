/**
 * Projects — every claim below is taken from the public repositories at github.com/Marfelcrisly
 * (README files and source code). Years reflect the repositories' last activity.
 */
import clusterPlot from '../assets/works/segmentation-clusters.webp'
import { sispakShot, type ResponsiveImage } from './media'

/* ------------------------------------------------------------------------------------------ */
/* Featured: Sispak CBR                                                                        */
/* ------------------------------------------------------------------------------------------ */

export const sispak = {
  name: 'Sispak CBR',
  fullTitle: 'Sispak CBR — Diagnosa Kerusakan Laptop',
  subtitle: 'Laptop fault diagnosis with Case-Based Reasoning',
  year: '2026',
  context: 'Independent project',
  repo: 'https://github.com/Marfelcrisly/sispak-cbr-diagnosa-laptop',
  lede: 'An expert system that reasons from experience. Select the symptoms a laptop shows; it compares them with a base of past cases and recommends the closest fault — and how to fix it.',
  problem:
    'Laptop faults are hard for non-technical users to recognise — especially when different faults share similar symptoms. The system gives a fast, structured first diagnosis.',
  approach:
    'Case-Based Reasoning solves a new problem by comparing it with past cases that resemble it — and every reviewed case can become new knowledge.',
  scoping:
    'In the app, a user first chooses a Hardware or Software scope; symptoms and cases are filtered to that category before scoring.',
} as const

export interface CycleStep {
  readonly key: 'retrieve' | 'reuse' | 'revise' | 'retain'
  readonly label: string
  readonly text: string
}

/** The 4R cycle, as implemented in DiagnosaController, RetainController and EvaluasiController. */
export const cbrCycle: readonly CycleStep[] = [
  {
    key: 'retrieve',
    label: 'Retrieve',
    text: 'Score the selected symptoms against every case in the case base using a weighted hybrid similarity.',
  },
  {
    key: 'reuse',
    label: 'Reuse',
    text: 'Recommend the fault and solution of the most similar case — and keep the top three on record for transparency.',
  },
  {
    key: 'revise',
    label: 'Revise',
    text: 'When the best match falls below the similarity threshold (70% by default), the diagnosis is flagged for review by an admin or technician.',
  },
  {
    key: 'retain',
    label: 'Retain',
    text: 'Approved reviews are written back as new, auto-numbered cases — the knowledge base grows with every confirmed diagnosis.',
  },
]

export interface Role {
  readonly id: string
  readonly title: string
  readonly original: string
  readonly duties: readonly string[]
}

/** Roles and permissions, from the project README ("Role Pengguna"). */
export const sispakRoles: readonly Role[] = [
  {
    id: 'admin',
    title: 'Admin',
    original: 'Admin',
    duties: [
      'Manages symptoms, faults and the case base',
      'Sets the CBR similarity threshold',
      'Monitors the statistics dashboard and diagnosis history',
      'Exports PDF reports',
      'Approves or rejects retain cases',
    ],
  },
  {
    id: 'technician',
    title: 'Technician',
    original: 'Teknisi',
    duties: [
      'Reviews case data',
      'Helps validate retain cases',
      'Views diagnoses within their access rights',
    ],
  },
  {
    id: 'user',
    title: 'User',
    original: 'User',
    duties: [
      'Selects symptoms and runs a diagnosis',
      'Reads the recommended fault and solution',
      'Keeps a personal diagnosis history',
    ],
  },
]

export interface Spec {
  readonly label: string
  readonly value: string
}

export const sispakSpecs: readonly Spec[] = [
  { label: 'Framework', value: 'Laravel 10 · PHP 8.1+' },
  { label: 'Database', value: 'MySQL' },
  { label: 'Interface', value: 'Blade · Bootstrap 5' },
  { label: 'Access', value: 'Laravel Breeze auth · role middleware' },
  { label: 'Analytics', value: 'Chart.js dashboards' },
  { label: 'Reports', value: 'PDF export with DomPDF' },
  { label: 'Seeded knowledge', value: '30 symptoms · 16 faults · 20 weighted cases' },
  { label: 'Learning loop', value: 'Threshold → retain queue → approve / reject' },
  { label: 'Quality', value: 'Expert validation & accuracy by date range' },
]

export interface Screen {
  readonly slug: string
  readonly title: string
  readonly caption: string
  readonly image: ResponsiveImage
}

const screen = (slug: string, title: string, caption: string, alt: string): Screen => ({
  slug,
  title,
  caption,
  image: sispakShot(slug, alt),
})

/** Real screenshots from the repository's /screenshots folder (browser chrome cropped). */
export const sispakScreens: readonly Screen[] = [
  screen(
    'login',
    'Sign in',
    'Multi-role access for Admin, Technician and User.',
    'Sispak CBR sign-in page: a blue panel introducing laptop hardware and software diagnosis beside a login form.',
  ),
  screen(
    'diagnosis',
    'Diagnose',
    'Search symptoms and choose a Hardware or Software scope.',
    'Diagnosis form with a symptom search box, a category selector and collapsible Software and Hardware symptom groups.',
  ),
  screen(
    'history',
    'Diagnosis record',
    'Result, category, similarity, review status and the recommended solution.',
    'Diagnosis detail: case C001, battery fault, 38.82% similarity, status Needs Review, the solution and six selected hardware symptoms.',
  ),
  screen(
    'retain',
    'Retain review',
    'A below-threshold diagnosis waiting for an expert decision.',
    'Retain detail #22: best match C001 at 38.82% similarity with pending status and the list of selected symptoms.',
  ),
  screen(
    'evaluation',
    'Expert validation',
    'System predictions compared with expert decisions to measure accuracy.',
    'Evaluation page with totals for validated diagnoses, correct predictions and accuracy, and a prediction-versus-expert table.',
  ),
  screen(
    'dashboard-admin',
    'Admin dashboard',
    'Diagnosis, review and retain statistics with date filters and PDF export.',
    'Admin dashboard with date-range filters, statistic cards for diagnoses, reviews and retain status, and an Export PDF button.',
  ),
  screen(
    'dashboard-technician',
    'Technician dashboard',
    'The pending retain queue — each row one click from review.',
    'Technician dashboard listing pending retain cases with best case, fault, similarity and review buttons.',
  ),
  screen(
    'dashboard-user',
    'User dashboard',
    'Personal diagnosis activity, validity and pending reviews.',
    'User dashboard summarising total diagnoses, valid results, items awaiting review and a table of recent diagnoses.',
  ),
  screen(
    'symptoms',
    'Symptom data',
    'Searchable symptoms with Hardware / Software categories.',
    'Symptom management table with codes, names, category badges and edit and delete actions.',
  ),
  screen(
    'faults',
    'Fault data',
    'Faults with their category and recommended solution.',
    'Fault management table listing hardware faults with their solutions and edit and delete actions.',
  ),
]

/** The production diagnosis behind the "Retain #22" screenshot — replayed by the in-browser engine. */
export const productionReplay = {
  label: 'Retain #22',
  selected: ['G10', 'G12', 'G14', 'G22', 'G26', 'G33'],
  /** G33 exists only in the production database (added via the admin panel after seeding). */
  productionOnly: { G33: 'Fan makes a loud / squeaking noise (Kipas mengeluarkan bunyi berisik/berdecit)' },
  bestCase: 'C001',
  similarity: 38.82,
} as const

/** Earlier work that this system evolved from (diagnosaLambung, 2024). */
export const sispakLineage = [
  {
    year: '2024',
    name: 'Diagnosa Lambung',
    stack: 'CodeIgniter 4',
    method: 'Similarity as weighted case coverage, banded LOW / MEDIUM / HIGH.',
  },
  {
    year: '2026',
    name: 'Sispak CBR',
    stack: 'Laravel 10',
    method: 'Hybrid 70/30 similarity, threshold-driven retain queue and expert evaluation.',
  },
] as const

/* ------------------------------------------------------------------------------------------ */
/* Selected works                                                                              */
/* ------------------------------------------------------------------------------------------ */

export interface Metric {
  readonly label: string
  readonly value: number
  readonly detail: string
}

export interface Work {
  readonly id: string
  readonly title: string
  readonly year: string
  readonly kind: string
  readonly summary: string
  readonly highlights: readonly string[]
  readonly stack: readonly string[]
  readonly repo: string
  readonly note?: string
  readonly metrics?: {
    readonly caption: string
    readonly unit: string
    readonly items: readonly Metric[]
  }
  readonly figure?: ResponsiveImage & { readonly caption: string }
  /** Visual motif for the generative cover art. */
  readonly motif: 'clusters' | 'ledger' | 'assistant' | 'graph' | 'grid' | 'terminal'
}

export const works: readonly Work[] = [
  {
    id: 'customer-segmentation',
    title: 'Customer Segmentation & Predictive Analytics',
    year: '2026',
    kind: 'Machine Learning · Data Analytics',
    summary:
      'An end-to-end analytics pipeline: unsupervised clustering groups customers into segments, then supervised models learn to assign new customers to a segment automatically.',
    highlights: [
      'Exploratory analysis of feature distributions and correlations, then scaling and PCA for dimensionality reduction.',
      'Clustering into customer segments, inverse-transformed back to the original scale to profile each one.',
      'One-hot encoding and a stratified 80:20 split; a Decision Tree baseline, then a Random Forest tuned with GridSearchCV.',
    ],
    stack: ['Python', 'Pandas', 'scikit-learn', 'PCA', 'Jupyter'],
    repo: 'https://github.com/Marfelcrisly/customer-segmentation-predictive-analytics',
    note: 'Final submission for Dicoding’s “Belajar Machine Learning untuk Pemula” class.',
    metrics: {
      caption: 'Test-set accuracy reported in the project README',
      unit: '%',
      items: [
        { label: 'Decision Tree', value: 85, detail: 'Baseline · F1 0.84' },
        { label: 'Random Forest', value: 89, detail: 'Exploration · F1 0.89' },
        { label: 'Random Forest, tuned', value: 92, detail: 'GridSearchCV · F1 0.92' },
      ],
    },
    figure: {
      src: clusterPlot,
      width: 841,
      height: 704,
      alt: 'Scatter plot of customers projected onto two principal components, coloured into three clusters with red centroid markers.',
      caption: 'Cluster plot from the notebook — segments projected with PCA.',
    },
    motif: 'clusters',
  },
  {
    id: 'sims-ppob',
    title: 'SIMS PPOB',
    year: '2025',
    kind: 'Front-End · Payments UI',
    summary:
      'A PPOB (digital payment) web app built on Nutech Integrasi’s take-home test API: membership, balance top-up, service payments and transaction history.',
    highlights: [
      'Token auth held in Redux Toolkit and localStorage, with private and public-only route guards.',
      'Formik + Yup validation across registration, login, top-up and profile forms.',
      'Balance, services and promo banners on the home screen; paginated history with “Show more”; profile editing with image upload.',
    ],
    stack: ['React 19', 'Redux Toolkit', 'React Router 7', 'Formik + Yup', 'Axios', 'React-Toastify'],
    repo: 'https://github.com/Marfelcrisly/sims-ppob-marfelcrisly',
    motif: 'ledger',
  },
  {
    id: 'toko-ai',
    title: 'Toko AI E-commerce',
    year: '2025',
    kind: 'Full-Stack Prototype · Generative AI',
    summary:
      'A Flask storefront prototype with an AI shopping assistant: Google Gemini answers questions grounded in the catalogue — or in the product being viewed — and declines anything off-topic.',
    highlights: [
      'Product search across names and descriptions, product detail pages and session-based sign-in.',
      'Cart persisted in localStorage, flowing into checkout and an order confirmation.',
      'An /ask_ai endpoint that assembles a product-context prompt for Gemini 1.5 Flash.',
    ],
    stack: ['Python', 'Flask', 'Gemini API', 'Jinja', 'JavaScript'],
    repo: 'https://github.com/Marfelcrisly/toko-ai-ecommerce',
    motif: 'assistant',
  },
  {
    id: 'diagnosa-lambung',
    title: 'Diagnosa Lambung',
    year: '2024',
    kind: 'Undergraduate thesis · Expert System',
    summary:
      'An earlier expert system for gastric conditions: a patient’s symptoms are compared with weighted historical cases, and the closest case sets the diagnosis and its similarity percentage.',
    highlights: [
      'Similarity = matched symptom weights ÷ total case weights × 100, banded LOW / MEDIUM / HIGH.',
      'Manages diseases, symptoms, weights, symptom relations, past cases and patients.',
      'Role-based menu access on an AdminLTE dashboard.',
    ],
    stack: ['PHP', 'CodeIgniter 4', 'MySQL', 'AdminLTE'],
    repo: 'https://github.com/Marfelcrisly/diagnosaLambung',
    note: 'An earlier take on case-similarity diagnosis, two years before Sispak CBR.',
    motif: 'graph',
  },
  {
    id: 'crud-produk',
    title: 'CRUD Produk App',
    year: '2025',
    kind: 'Back-End · .NET',
    summary:
      'A product-management web app with full create, read, update and delete flows — built with ASP.NET Core MVC and Entity Framework Core on MySQL as part of my web development studies.',
    highlights: [
      'MVC controllers and views for listing, adding, editing and deleting products.',
      'Entity Framework Core data access against a MySQL database.',
    ],
    stack: ['C#', 'ASP.NET Core MVC', 'Entity Framework Core', 'MySQL', 'Bootstrap 5'],
    repo: 'https://github.com/Marfelcrisly/CrudProdukApp',
    motif: 'grid',
  },
  {
    id: 'first-ai-agent',
    title: 'My First AI Agent',
    year: '2025',
    kind: 'AI · LLM Integration',
    summary:
      'A terminal-based AI agent in Python on the official OpenAI SDK and GPT-4o-mini — my starting point for integrating large language models into custom applications.',
    highlights: [
      'Interactive question-and-answer loop in the terminal.',
      'A configurable system role for prompt engineering.',
      'API key loaded from environment variables via python-dotenv.',
    ],
    stack: ['Python', 'OpenAI API', 'GPT-4o-mini', 'python-dotenv'],
    repo: 'https://github.com/Marfelcrisly/MyFirstAIAgent',
    motif: 'terminal',
  },
]
