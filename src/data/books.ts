/**
 * Axborot-resurs markazi sahifasidagi 3D javon: dasturlash bo'yicha mashhur kitoblar (asl nomi, muallifi,
 * birinchi nashr yili). Muqovalar rasm emas — CSS'da chiziladi (`cover` ranglari va `motif` naqshi).
 * Javonda nashr yili bo'yicha tartiblanadi.
 */
export type BookTopic =
  'algorithms' | 'craft' | 'architecture' | 'languages' | 'data' | 'management'

export type Book = {
  id: string
  title: string
  authors: string
  year: number
  topic: BookTopic
  /** Muqova foni va matn rangi */
  cover: { bg: string; fg: string }
  /** Muqovadagi naqsh: 0 — doiralar, 1 — chiziqlar, 2 — to'r, 3 — uchburchak */
  motif: 0 | 1 | 2 | 3
}

export const BOOKS: Book[] = [
  {
    id: 'mythical-man-month',
    title: 'The Mythical Man-Month',
    authors: 'Frederick P. Brooks Jr.',
    year: 1975,
    topic: 'management',
    cover: { bg: '#2b2f38', fg: '#ffe3a3' },
    motif: 3,
  },
  {
    id: 'c-programming-language',
    title: 'The C Programming Language',
    authors: 'Brian W. Kernighan, Dennis M. Ritchie',
    year: 1978,
    topic: 'languages',
    cover: { bg: '#f3efe6', fg: '#1f2a44' },
    motif: 2,
  },
  {
    id: 'sicp',
    title: 'Structure and Interpretation of Computer Programs',
    authors: 'Harold Abelson, Gerald Jay Sussman',
    year: 1985,
    topic: 'languages',
    cover: { bg: '#5b2a86', fg: '#f6eefc' },
    motif: 0,
  },
  {
    id: 'introduction-to-algorithms',
    title: 'Introduction to Algorithms',
    authors: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein',
    year: 1990,
    topic: 'algorithms',
    cover: { bg: '#1f2a44', fg: '#ffffff' },
    motif: 2,
  },
  {
    id: 'code-complete',
    title: 'Code Complete',
    authors: 'Steve McConnell',
    year: 1993,
    topic: 'craft',
    cover: { bg: '#d9a441', fg: '#2b1d00' },
    motif: 1,
  },
  {
    id: 'design-patterns',
    title: 'Design Patterns',
    authors: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
    year: 1994,
    topic: 'architecture',
    cover: { bg: '#b3132b', fg: '#ffffff' },
    motif: 3,
  },
  {
    id: 'pragmatic-programmer',
    title: 'The Pragmatic Programmer',
    authors: 'Andrew Hunt, David Thomas',
    year: 1999,
    topic: 'craft',
    cover: { bg: '#e8e1d4', fg: '#7a1020' },
    motif: 0,
  },
  {
    id: 'refactoring',
    title: 'Refactoring',
    authors: 'Martin Fowler',
    year: 1999,
    topic: 'craft',
    cover: { bg: '#264653', fg: '#e9f5f2' },
    motif: 1,
  },
  {
    id: 'clean-code',
    title: 'Clean Code',
    authors: 'Robert C. Martin',
    year: 2008,
    topic: 'craft',
    cover: { bg: '#0a0a0b', fg: '#ffffff' },
    motif: 1,
  },
  {
    id: 'eloquent-javascript',
    title: 'Eloquent JavaScript',
    authors: 'Marijn Haverbeke',
    year: 2011,
    topic: 'languages',
    cover: { bg: '#f2c94c', fg: '#1a1a1a' },
    motif: 0,
  },
  {
    id: 'python-crash-course',
    title: 'Python Crash Course',
    authors: 'Eric Matthes',
    year: 2015,
    topic: 'languages',
    cover: { bg: '#3d5a80', fg: '#ffffff' },
    motif: 2,
  },
  {
    id: 'grokking-algorithms',
    title: 'Grokking Algorithms',
    authors: 'Aditya Y. Bhargava',
    year: 2016,
    topic: 'algorithms',
    cover: { bg: '#e76f51', fg: '#ffffff' },
    motif: 3,
  },
  {
    id: 'clean-architecture',
    title: 'Clean Architecture',
    authors: 'Robert C. Martin',
    year: 2017,
    topic: 'architecture',
    cover: { bg: '#7a1020', fg: '#fdf0f2' },
    motif: 2,
  },
  {
    id: 'designing-data-intensive-applications',
    title: 'Designing Data-Intensive Applications',
    authors: 'Martin Kleppmann',
    year: 2017,
    topic: 'data',
    cover: { bg: '#0f3d3e', fg: '#d8f3dc' },
    motif: 0,
  },
]
