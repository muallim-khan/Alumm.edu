import Fuse from 'fuse.js'
import raw from '../data/courses.json'
import { CURRICULA } from '../data/curricula'
import { get, set } from '../lib/storage'
import type { Course, Lesson } from '../types'
const build = (id: string) => (CURRICULA[id] ?? []).map(([title, ls], mi) => ({ id: `${id}-m${mi + 1}`, title, lessons: ls.map(([t, s, m, p], li): Lesson => ({ id: `${id}-m${mi + 1}-l${li + 1}`, title: t, summary: s, minutes: m, points: p, preview: mi === 0 && li === 0 })) }))
const OWNERS: Record<string, string> = { 'intro-ml': 'demo-instructor' }
const BASE: Course[] = (raw as unknown as Omit<Course, 'curriculum' | 'status'>[]).map((r) => ({ ...r, status: 'published' as const, ownerId: OWNERS[r.id], curriculum: build(r.id) }))
const baseIds = new Set(BASE.map((c) => c.id))
export const isBuiltIn = (id: string) => baseIds.has(id)
const loadAll = (): Course[] => { const e = get<Record<string, Course>>('course:edits', {}); return [...BASE.map((b) => e[b.id] ?? b), ...get<Course[]>('course:custom', [])] }
/** Published courses only: what visitors and students see. Rebuilt in place whenever staff change the catalogue. */
export const courses: Course[] = []
export const categories: string[] = []
let fuse = new Fuse<Course>([], { keys: ['title'] })
function rebuild() {
  const pub = loadAll().filter((c) => c.status !== 'draft')
  courses.splice(0, courses.length, ...pub); categories.splice(0, categories.length, ...Array.from(new Set(pub.map((c) => c.category))))
  fuse = new Fuse(courses, { keys: ['title', 'category', 'instructor', 'summary', 'interests'], threshold: 0.35 })
}
rebuild()
export const allCourses = () => loadAll()
export const findCourse = (id?: string) => loadAll().find((c) => c.id === id)
export function saveCourse(c: Course) {
  const curriculum = c.curriculum.map((m, mi) => ({ ...m, lessons: m.lessons.map((l, li) => ({ ...l, preview: mi === 0 && li === 0 })) }))
  const out: Course = { ...c, curriculum, modules: curriculum.length, lessons: curriculum.reduce((n, m) => n + m.lessons.length, 0) }
  if (isBuiltIn(c.id)) set('course:edits', { ...get<Record<string, Course>>('course:edits', {}), [c.id]: out })
  else { const cu = get<Course[]>('course:custom', []), i = cu.findIndex((x) => x.id === c.id); if (i >= 0) cu[i] = out; else cu.push(out); set('course:custom', cu) }
  rebuild()
}
export function deleteCourse(id: string) { if (isBuiltIn(id)) return false; set('course:custom', get<Course[]>('course:custom', []).filter((x) => x.id !== id)); rebuild(); return true }
export const setCourseStatus = (id: string, status: Course['status']) => { const c = findCourse(id); if (c) saveCourse({ ...c, status }) }
export const searchCourses = (q: string): Course[] => (q.trim() ? fuse.search(q).map((r) => r.item) : courses)
export const getCourse = (id?: string) => courses.find((c) => c.id === id)
export const allLessons = (c: Course): Lesson[] => c.curriculum.flatMap((m) => m.lessons)
export const moduleOf = (c: Course, lessonId: string) => c.curriculum.find((m) => m.lessons.some((l) => l.id === lessonId))
export const naira = (n: number) => (n === 0 ? 'Free' : `₦${n.toLocaleString('en-NG')}`)
export const GENERIC_FAQS: [string, string][] = [['Is this a real qualification?', 'Certificates are demonstration certificates issued inside this competition prototype. They are not accredited.'], ['Is my payment real?', 'No. Alumm is a prototype. No payment is collected and no card details are requested.']]
