import type { Course, Level } from '../types'
import { courses } from './courseService'
import { enrolledIds, progress, completionTimes } from './progressService'
import { GOALS, HOURS, INTERESTS, getPrefs, hoursMax, labelOf, type Prefs } from './onboardingService'
export interface Rec { course: Course; score: number; why: string }
const LV: Record<Level, number> = { Beginner: 0, Intermediate: 1, Advanced: 2 }
const nice = (a: string[]) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1])
function rate(c: Course, p: Prefs): Rec | null {
  let s = c.featured ? 3 : 0
  const why: string[] = []
  if (p.budget === 'free' && c.price > 0) return null
  if (p.budget === 'affordable' && c.price > 15000) return null
  const ov = c.interests.filter((i) => p.interests.includes(i))
  if (ov.length) { s += 40 + (ov.length - 1) * 10; why.push(`you are interested in ${nice(ov.map((i) => labelOf(INTERESTS, i)))}`) }
  if (p.level) {
    const d = LV[c.level] - LV[p.level]
    if (d === 0) { s += 25; why.push(`it suits your ${p.level.toLowerCase()} experience`) } else if (d === -1) s += 10; else if (d === 1) s -= 10; else s -= 30
  }
  if (p.goal && c.goals.includes(p.goal)) { s += 15; why.push(`it supports your goal to ${GOALS.find((g) => g[0] === p.goal)?.[2]}`) }
  if (p.budget === 'free') { s += 20; why.push('it is free') } else if (p.budget === 'affordable') { s += 15; why.push(c.price === 0 ? 'it is free' : 'it fits your budget') }
  if (p.hours) { if (c.hoursPerWeek <= hoursMax(p.hours)) { s += 10; why.push(`it fits ${labelOf(HOURS, p.hours).toLowerCase()}`) } else s -= 10 }
  const why2 = why.length ? `${ov.length ? 'Recommended because' : 'Closest match: '} ${nice(why.slice(0, 4))}.`.replace(': ', ': ').replace('because ', 'because ') : 'A popular starting point for new learners.'
  return { course: c, score: s, why: why2 }
}
export function recommend(u: string) {
  const p = getPrefs(u), mine = new Set(enrolledIds(u)), has = p.status === 'done'
  const prefs: Prefs = has ? p : { status: 'skipped', interests: [] }
  const ranked = courses.filter((c) => !mine.has(c.id)).map((c) => rate(c, prefs)).filter((r): r is Rec => !!r).sort((a, b) => b.score - a.score)
  const forYou = ranked.slice(0, 3)
  const ids = new Set(forYou.map((r) => r.course.id))
  const explore = ranked.filter((r) => !ids.has(r.course.id) && !r.course.interests.some((i) => prefs.interests.includes(i))).slice(0, 3).map((r) => ({ ...r, why: `Something new: ${r.course.category} is outside your chosen interests, and it is ${r.course.level.toLowerCase()} level.` }))
  const popular = courses.filter((c) => !mine.has(c.id) && (c.level === 'Beginner' || c.featured)).sort((a, b) => +b.featured - +a.featured || a.price - b.price).slice(0, 3).map((c) => ({ course: c, score: 0, why: c.price === 0 ? 'A free, popular starting point.' : 'A popular beginner-friendly course.' }))
  const cont = courses.filter((c) => mine.has(c.id) && progress(u, c).pct < 100).sort((a, b) => progress(u, b).last - progress(u, a).last)
  const note = has && forYou.length < 3 ? `Only ${forYou.length} ${forYou.length === 1 ? 'course matches' : 'courses match'} your budget and level, so these are the closest options.` : ''
  void completionTimes
  return { forYou, explore, popular, cont, note, has }
}
