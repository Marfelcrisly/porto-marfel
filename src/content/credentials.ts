/**
 * Verified certifications — from github.com/Marfelcrisly/marfelcrisly (README, /img and /docs).
 * Dates are read from the certificates; verification URLs were extracted from the PDFs.
 */

export interface Credential {
  readonly id: string
  /** ISO date of issue. */
  readonly date: string
  readonly title: string
  /** Original (Indonesian) course title, when the course is in Indonesian. */
  readonly originalTitle?: string
  readonly issuer: string
  readonly area: 'Data' | 'AI' | 'Programming'
  readonly verifyUrl: string
}

export const credentials: readonly Credential[] = [
  {
    id: 'meta-data-analysis',
    date: '2026-04-05',
    title: 'Data Analysis with Spreadsheets and SQL',
    issuer: 'Meta · Coursera',
    area: 'Data',
    verifyUrl: 'https://coursera.org/verify/NU5DRWDSNWA2',
  },
  {
    id: 'azure-gen-ai',
    date: '2026-05-07',
    title: 'Building Gen AI Applications with Microsoft Azure',
    originalTitle: 'Membangun Aplikasi Gen AI dengan Microsoft Azure',
    issuer: 'Microsoft × Dicoding Indonesia',
    area: 'AI',
    verifyUrl: 'https://www.dicoding.com/certificates/MEPJO2W8LZ3V',
  },
  {
    id: 'fabric-data-science',
    date: '2026-05-07',
    title: 'Applied Data Science with Microsoft Fabric',
    originalTitle: 'Belajar Penerapan Data Science dengan Microsoft Fabric',
    issuer: 'Microsoft × Dicoding Indonesia',
    area: 'Data',
    verifyUrl: 'https://www.dicoding.com/certificates/1RXYWQ73QZVM',
  },
  {
    id: 'python-basics',
    date: '2026-05-09',
    title: 'Getting Started with Python Programming',
    originalTitle: 'Memulai Pemrograman dengan Python',
    issuer: 'Dicoding Indonesia',
    area: 'Programming',
    verifyUrl: 'https://www.dicoding.com/certificates/98XW0O38JXM3',
  },
  {
    id: 'ml-beginners',
    date: '2026-05-24',
    title: 'Machine Learning for Beginners',
    originalTitle: 'Belajar Machine Learning untuk Pemula',
    issuer: 'Dicoding Indonesia',
    area: 'AI',
    verifyUrl: 'https://www.dicoding.com/certificates/JLX1VR162Z72',
  },
  {
    id: 'data-processing',
    date: '2026-05-30',
    title: 'Data Processing Fundamentals',
    originalTitle: 'Belajar Fundamental Pemrosesan Data',
    issuer: 'Dicoding Indonesia',
    area: 'Data',
    verifyUrl: 'https://www.dicoding.com/certificates/98XW0Y6RLXM3',
  },
]
