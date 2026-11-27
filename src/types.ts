export type Level = 'Beginner' | 'Intermediate' | 'Advanced'
export interface Lesson { id: string; title: string; summary: string; minutes: number; points: string[]; preview?: boolean }
export interface Module { id: string; title: string; lessons: Lesson[] }
export interface Course {
  id: string; title: string; category: string; level: Level; weeks: number; price: number; instructor: string; instructorRole: string
  summary: string; overview: string; modules: number; lessons: number; hoursPerWeek: number; featured: boolean
  interests: string[]; goals: string[]; learningOutcomes: string[]; prerequisites: string[]; audience: string[]; faqs: [string, string][]
  curriculum: Module[]
  status: 'published' | 'draft'; ownerId?: string
}
