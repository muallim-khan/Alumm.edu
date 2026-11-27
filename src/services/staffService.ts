import { del, set } from '../lib/storage'
import { allCourses, allLessons } from './courseService'
import { completionTimes, enrolments, progress, resetLearning } from './progressService'
import { createUser, deleteUser, isDemoAccount, listUsers, type User } from './authService'
export interface LearnerRow { user: User; course: ReturnType<typeof allCourses>[number]; at: number; p: ReturnType<typeof progress> }
/** One row per student per enrolled course. Optionally limited to a set of course ids (an instructor's own courses). */
export function learnerRows(courseIds?: Set<string>): LearnerRow[] {
  const courses = allCourses(), rows: LearnerRow[] = []
  for (const user of listUsers().filter((u) => u.role === 'student')) for (const [cid, at] of Object.entries(enrolments(user.id))) {
    const course = courses.find((c) => c.id === cid); if (!course || (courseIds && !courseIds.has(cid))) continue
    rows.push({ user, course, at, p: progress(user.id, course) })
  }
  return rows
}
export function courseStats(rows: LearnerRow[], courseId: string) {
  const r = rows.filter((x) => x.course.id === courseId)
  return { enrolled: r.length, completed: r.filter((x) => x.p.pct === 100).length, avg: r.length ? Math.round(r.reduce((n, x) => n + x.p.pct, 0) / r.length) : 0 }
}
export function activeLearners(days = 7) {
  const since = Date.now() - days * 864e5
  return listUsers().filter((u) => u.role === 'student' && completionTimes(u.id).some((t) => t >= since)).length
}
export function removeUserData(id: string) { resetLearning(id); del(`prefs:${id}`) }
export function removeUser(actor: string, id: string) { deleteUser(actor, id); removeUserData(id) }
/* ---- Clearly labelled sample learners so reviewers can see the staff views populated ---- */
const SAMPLES = [['Fatima Bello', 'web-dev-101', 7, 'cyber-basics', 3], ['Emeka Obi', 'data-analysis', 9, 'intro-ml', 2], ['Musa Ibrahim', 'cyber-basics', 5, 'web-dev-101', 1], ['Zainab Sani', 'intro-ml', 4, 'data-analysis', 6], ['Chidi Okafor', 'embedded-iot', 8, 'digital-marketing', 2]] as const
export const hasSamples = () => listUsers().some((u) => u.email.startsWith('sample'))
export async function loadSamples() {
  const courses = allCourses()
  for (const [i, s] of SAMPLES.entries()) {
    const email = `sample${i + 1}@alumm.example`; if (listUsers().some((u) => u.email === email)) continue
    const u = await createUser({ name: s[0], email, password: 'Demo@1234', role: 'student' })
    const enr: Record<string, number> = {}, done: Record<string, Record<string, number>> = {}
    for (const [cid, n] of [[s[1], s[2]], [s[3], s[4]]] as [string, number][]) {
      const c = courses.find((x) => x.id === cid); if (!c) continue
      enr[cid] = Date.now() - (12 - i) * 864e5; done[cid] = {}
      allLessons(c).slice(0, n).forEach((l, k) => { done[cid][l.id] = Date.now() - Math.max(0, (n - k + i) % 9) * 864e5 })
    }
    set(`enr:${u.id}`, enr); set(`done:${u.id}`, done)
  }
}
export function clearSamples(actor: string) { listUsers().filter((u) => u.email.startsWith('sample') && !isDemoAccount(u.id)).forEach((u) => removeUser(actor, u.id)) }
