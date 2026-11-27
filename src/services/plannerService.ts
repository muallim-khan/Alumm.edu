import { dayKey, get, set } from '../lib/storage'
import { allLessons, courses } from './courseService'
import { enrolledIds, progress } from './progressService'
import { getPrefs, hoursMax } from './onboardingService'
export interface Session { id: string; date: string; title: string; courseId?: string; minutes: number; done: boolean }
export interface Plan { goalHours: number; days: number[]; sessions: Session[] }
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export function getPlan(u: string): Plan {
  const p = get<Plan | null>(`plan:${u}`, null)
  if (p) return p
  const h = Math.min(hoursMax(getPrefs(u).hours), 12), goal = h === 99 ? 3 : h
  return { goalHours: goal, days: goal <= 3 ? [2, 4] : goal <= 6 ? [1, 3, 5] : [1, 2, 4, 6], sessions: [] }
}
export const savePlan = (u: string, p: Plan) => set(`plan:${u}`, p)
export function weekDates(offset = 0) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + offset * 7); return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return dayKey(x) }) }
export const parseKey = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const sessionMinutes = (p: Plan) => Math.max(15, Math.round((p.goalHours * 60) / Math.max(1, p.days.length) / 15) * 15)
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
/** Builds this week's sessions from the learner's preferred days, using each enrolled course's next lesson. */
export function suggestWeek(u: string): Session[] {
  const p = getPlan(u), week = weekDates(), today = dayKey(new Date())
  const next = courses.filter((c) => enrolledIds(u).includes(c.id)).map((c) => ({ c, n: progress(u, c).next })).filter((x) => x.n)
  const days = week.filter((k) => p.days.includes(parseKey(k).getDay()) && k >= today && !p.sessions.some((s) => s.date === k))
  const out: Session[] = days.map((date, i) => { const t = next[i % Math.max(1, next.length)]; return { id: uid(), date, title: t ? `${t.c.title}: ${t.n!.title}` : 'Study session', courseId: t?.c.id, minutes: sessionMinutes(p), done: false } })
  savePlan(u, { ...p, sessions: [...p.sessions, ...out] })
  void allLessons
  return out
}
import { dayKey as dk } from '../lib/storage'
import { doneMap } from './progressService'
/** Minutes of lessons the learner actually completed this week (tracked, never estimated). */
export function minutesThisWeek(u: string) {
  const w = new Set(weekDates()); let m = 0
  for (const c of courses) { const dm = doneMap(u, c.id); for (const l of allLessons(c)) if (l.id in dm && w.has(dk(dm[l.id]))) m += l.minutes }
  return m
}
