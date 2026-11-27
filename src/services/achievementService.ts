import { dayKey } from '../lib/storage'
import { courses } from './courseService'
import { activityByDay, completionTimes, enrolments, progress } from './progressService'
const dn = (k: string) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000 }
export function streaks(u: string) {
  const days = Object.keys(activityByDay(u)).sort(), set = new Set(days)
  let cur = 0; const d = new Date(); d.setHours(12)
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1)
  while (set.has(dayKey(d))) { cur++; d.setDate(d.getDate() - 1) }
  let longest = 0, run = 0
  days.forEach((k, i) => { run = i > 0 && dn(k) - dn(days[i - 1]) === 1 ? run + 1 : 1; longest = Math.max(longest, run) })
  return { current: cur, longest }
}
export interface Badge { id: string; title: string; desc: string; hint: string; unlocked: boolean; at?: number }
export function badges(u: string): Badge[] {
  const enr = Object.values(enrolments(u)), times = completionTimes(u), st = streaks(u)
  const ps = courses.map((c) => ({ c, p: progress(u, c) })).filter((x) => x.p.done > 0 || u in {} || enr.length)
  const finished = ps.filter((x) => x.p.pct === 100), half = ps.filter((x) => x.p.pct >= 50)
  const fin = finished.map((x) => x.p.last).sort()
  return [
    { id: 'first-step', title: 'First Step', desc: 'Enrolled in your first course.', hint: 'Enrol in any course.', unlocked: enr.length > 0, at: Math.min(...enr) },
    { id: 'getting-started', title: 'Getting Started', desc: 'Completed your first lesson.', hint: 'Complete one lesson.', unlocked: times.length > 0, at: Math.min(...times) },
    { id: 'streak', title: 'Learning Streak', desc: 'Learned on 3 days in a row.', hint: 'Complete lessons on 3 consecutive days.', unlocked: st.longest >= 3 },
    { id: 'halfway', title: 'Halfway There', desc: 'Reached 50% in a course.', hint: 'Complete half the lessons in one course.', unlocked: half.length > 0 },
    { id: 'finisher', title: 'Course Finisher', desc: 'Completed your first course.', hint: 'Finish every lesson in a course.', unlocked: finished.length > 0, at: fin[0] },
    { id: 'explorer', title: 'Knowledge Explorer', desc: 'Completed two or more courses.', hint: 'Finish two courses.', unlocked: finished.length >= 2, at: fin[1] },
  ]
}
const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6) }
export function certificates(u: string) {
  return courses.map((c) => ({ course: c, p: progress(u, c) })).filter((x) => x.p.pct === 100).map(({ course, p }) => ({ course, completedAt: p.last, ref: `ALM-${new Date(p.last).getFullYear()}-${hash(u + course.id)}` }))
}
