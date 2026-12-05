/**
 * Capabilities. `groups` mirrors the "Keahlian Teknologi & Tools" section of the GitHub
 * profile README. `provenIn` lists additional tools that appear in the public project code.
 */

export interface SkillGroup {
  readonly id: string
  readonly title: string
  readonly blurb: string
  readonly items: readonly string[]
}

export const skillGroups: readonly SkillGroup[] = [
  {
    id: 'frontend',
    title: 'Front-End & UI',
    blurb: 'Interfaces that make system logic feel effortless.',
    items: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Bootstrap'],
  },
  {
    id: 'backend',
    title: 'Back-End & Database',
    blurb: 'Architecture, data models and the rules underneath.',
    items: ['PHP', 'Laravel', 'C', 'MySQL'],
  },
  {
    id: 'data-ai',
    title: 'Data Analytics & AI',
    blurb: 'From raw tables to models that predict and explain.',
    items: ['Python', 'Power BI', 'Pandas', 'Azure'],
  },
  {
    id: 'tools',
    title: 'Tools & Version Control',
    blurb: 'The everyday workbench.',
    items: ['Git', 'VS Code'],
  },
]

export interface ProvenTool {
  readonly name: string
  /** Project the tool appears in (public repository). */
  readonly project: string
}

export const provenIn: readonly ProvenTool[] = [
  { name: 'Blade', project: 'Sispak CBR' },
  { name: 'Chart.js', project: 'Sispak CBR' },
  { name: 'DomPDF', project: 'Sispak CBR' },
  { name: 'Redux Toolkit', project: 'SIMS PPOB' },
  { name: 'React Router', project: 'SIMS PPOB' },
  { name: 'Formik + Yup', project: 'SIMS PPOB' },
  { name: 'Axios', project: 'SIMS PPOB' },
  { name: 'scikit-learn', project: 'Customer Segmentation' },
  { name: 'Jupyter', project: 'Customer Segmentation' },
  { name: 'Flask', project: 'Toko AI' },
  { name: 'Gemini API', project: 'Toko AI' },
  { name: 'OpenAI API', project: 'My First AI Agent' },
  { name: 'CodeIgniter 4', project: 'Diagnosa Lambung' },
  { name: 'ASP.NET Core MVC', project: 'CRUD Produk' },
  { name: 'Entity Framework Core', project: 'CRUD Produk' },
]

/** Words for the scroll-driven marquee — only skills evidenced in the README or project code. */
export const marqueeRows: readonly (readonly string[])[] = [
  ['React', 'Laravel', 'JavaScript', 'PHP', 'MySQL', 'Bootstrap'],
  ['Python', 'Pandas', 'Power BI', 'Azure', 'Machine Learning', 'Case-Based Reasoning'],
]
