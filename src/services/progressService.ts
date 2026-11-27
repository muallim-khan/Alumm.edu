import { dayKey, del, get, set } from '../lib/storage'
import type { Course, Lesson } from '../types'
import { allLessons, getCourse, moduleOf } from './courseService'
type Done = Record<string, Record<string, number>>
export interface OfflineItem { courseId: string; courseTitle: string; lessonId: string; title: string; summary: string; points: string[]; minutes: number; savedAt: number }
export const enrolments = (u: string) => get<Record<string, number>>(`enr:${u}`, {})
export const enrolledIds = (u: string) => Object.keys(enrolments(u))
export const isEnrolled = (u: string, c: string) => c in enrolments(u)
/** Enrols once; returns false when already enrolled or the course does not exist. */
export function enrol(u: string, c: string): boolean { const e = enrolments(u); if (c in e || !getCourse(c)) return false; e[c] = Date.now(); set(`enr:${u}`, e); return true }
const doneAll = (u: string) => get<Done>(`done:${u}`, {})
export const doneMap = (u: string, c: string) => doneAll(u)[c] ?? {}
export const isDone = (u: string, c: string, l: string) => l in doneMap(u, c)
export function isUnlocked(u: string, course: Course, idx: number) {
  const ls = allLessons(course)
  return isEnrolled(u, course.id) && (idx === 0 || isDone(u, course.id, ls[idx - 1].id) || isDone(u, course.id, ls[idx].id))
}
export function complete(u: string, course: Course, lessonId: string): { ok: boolean; already?: boolean; moduleDone?: string; courseDone?: boolean } {
  const ls = allLessons(course), idx = ls.findIndex((l) => l.id === lessonId)
  if (idx < 0 || !isUnlocked(u, course, idx)) return { ok: false }
  if (isDone(u, course.id, lessonId)) return { ok: true, already: true }
  const d = doneAll(u); d[course.id] = { ...(d[course.id] ?? {}), [lessonId]: Date.now() }; set(`done:${u}`, d)
  const mod = moduleOf(course, lessonId)
  const m = d[course.id]
  return { ok: true, moduleDone: mod && mod.lessons.every((l) => l.id in m) ? mod.title : undefined, courseDone: ls.every((l) => l.id in m) }
}
export function progress(u: string, course: Course) {
  const ls = allLessons(course), dm = doneMap(u, course.id), done = ls.filter((l) => l.id in dm).length
  return { done, total: ls.length, pct: ls.length ? Math.round((done / ls.length) * 100) : 0, next: ls.find((l) => !(l.id in dm)) as Lesson | undefined, last: Math.max(0, ...Object.values(dm)) }
}
/** Per-module completion for a course, e.g. Module 2: 1 of 3 lessons. */
export function moduleProgress(u: string, course: Course) {
  const dm = doneMap(u, course.id)
  return course.curriculum.map((m, i) => { const done = m.lessons.filter((l) => l.id in dm).length; return { id: m.id, index: i + 1, title: m.title, done, total: m.lessons.length, pct: m.lessons.length ? Math.round((done / m.lessons.length) * 100) : 0 } })
}
/** Lessons not yet completed, in course order. */
export const outstanding = (u: string, course: Course) => { const dm = doneMap(u, course.id); return allLessons(course).filter((l) => !(l.id in dm)) }
export const completionTimes = (u: string) => Object.values(doneAll(u)).flatMap((m) => Object.values(m))
export function activityByDay(u: string) { const r: Record<string, number> = {}; completionTimes(u).forEach((t) => { const k = dayKey(t); r[k] = (r[k] ?? 0) + 1 }); return r }
export const savedIds = (u: string) => get<string[]>(`saved:${u}`, [])
export const isSaved = (u: string, c: string) => savedIds(u).includes(c)
export const toggleSaved = (u: string, c: string) => { const s = savedIds(u); set(`saved:${u}`, s.includes(c) ? s.filter((x) => x !== c) : [...s, c]) }
export const offlineList = (u: string) => Object.values(get<Record<string, OfflineItem>>(`off:${u}`, {})).sort((a, b) => b.savedAt - a.savedAt)
export const isOffline = (u: string, l: string) => l in get<Record<string, OfflineItem>>(`off:${u}`, {})
export function saveOffline(u: string, course: Course, l: Lesson) { const o = get<Record<string, OfflineItem>>(`off:${u}`, {}); o[l.id] = { courseId: course.id, courseTitle: course.title, lessonId: l.id, title: l.title, summary: l.summary, points: l.points, minutes: l.minutes, savedAt: Date.now() }; set(`off:${u}`, o) }
export function removeOffline(u: string, l: string) { const o = get<Record<string, OfflineItem>>(`off:${u}`, {}); delete o[l]; set(`off:${u}`, o) }
export function resetLearning(u: string) { ['enr', 'done', 'saved', 'off', 'plan'].forEach((k) => del(`${k}:${u}`)) }
