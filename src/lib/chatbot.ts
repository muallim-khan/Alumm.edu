import type { Course } from '../types'
import { categories, courses, naira } from '../services/courseService'
import { enrolledIds, offlineList, progress } from '../services/progressService'
import { recommend } from '../services/recommendationService'
import { certificates, streaks } from '../services/achievementService'
import { getPrefs } from '../services/onboardingService'
export interface Link { label: string; to: string }
export interface Reply { text: string; links?: Link[] }
const open = (c: Course): Link => ({ label: `Open ${c.title}`, to: `/courses/${c.id}` })
const TOPICS: [RegExp, string][] = [[/\b(ai|artificial|machine|learning|data|python|analy)/, 'data'], [/\b(web|html|css|software|coding|code|programming|javascript)/, 'software'], [/\b(secur|cyber|hack|phish|password)/, 'security'], [/\b(business|market|whatsapp|sell|entrepreneur)/, 'business'], [/\b(embedded|iot|arduino|esp32|hardware|engineering|sensor)/, 'engineering']]
function byTopic(t: string) { const m = TOPICS.find(([r]) => r.test(t)); return m ? courses.filter((c) => c.interests.includes(m[1])) : [] }
function named(t: string) { return courses.find((c) => t.includes(c.title.toLowerCase()) || (c.id === 'web-dev-101' && /web dev/.test(t)) || (c.id === 'intro-ml' && /machine learning|\bml\b/.test(t)) || (c.id === 'data-analysis' && /data analysis/.test(t)) || (c.id === 'cyber-basics' && /cybersecurity/.test(t)) || (c.id === 'digital-marketing' && /digital marketing/.test(t)) || (c.id === 'embedded-iot' && /embedded|iot/.test(t))) }
export function reply(q: string, uid?: string): Reply {
  const t = q.toLowerCase(), c = named(t) ?? (byTopic(t).length === 1 ? byTopic(t)[0] : undefined), topic = byTopic(t)
  const mine = uid ? courses.filter((x) => enrolledIds(uid).includes(x.id)) : []
  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(t)) return { text: 'Hello! I can help with courses, prices, enrolment, your progress, certificates and offline learning. What would you like to know?' }
  if (/(offline|no data|low data|data saver|without internet)/.test(t)) return { text: `Open any lesson and choose Save for offline. Saved lessons are text only and stay on this device, so you can read them without a connection.${uid ? ` You have ${offlineList(uid).length} saved.` : ''} Data Saver (the lightning icon) hides decorative images and animations.`, links: uid ? [{ label: 'Offline Library', to: '/dashboard/offline' }] : undefined }
  if (/(certificate|certif)/.test(t)) return { text: uid ? `Certificates unlock when you finish every lesson in a course. You have ${certificates(uid).length} so far. They are demonstration certificates, not accredited qualifications.` : 'Finish every lesson in a course to unlock a demonstration certificate. Sign in to see yours.', links: [{ label: 'Certificates', to: uid ? '/dashboard/certificates' : '/signin' }] }
  if (/(planner|study plan|schedule|timetable|weekly goal)/.test(t)) return { text: 'The study planner lets you set a weekly goal, pick study days and schedule sessions. “Suggest my week” builds a plan from your next lessons.', links: [{ label: 'Study planner', to: uid ? '/dashboard/planner' : '/signin' }] }
  if (/(streak|achievement|badge)/.test(t)) return { text: uid ? `Your current streak is ${streaks(uid).current} day(s), longest ${streaks(uid).longest}. Badges unlock when you take the matching action.` : 'Badges unlock as you enrol, finish lessons and complete courses. Sign in to see yours.', links: [{ label: 'Achievements', to: uid ? '/dashboard/achievements' : '/signin' }] }
  if (/(progress|how far|my courses|enrolled)/.test(t)) {
    if (!uid) return { text: 'Sign in with a student account to see your progress.', links: [{ label: 'Sign in', to: '/signin' }] }
    if (!mine.length) return { text: 'You have not enrolled in a course yet. Browse the catalogue to begin.', links: [{ label: 'Discover courses', to: '/dashboard/discover' }] }
    return { text: mine.map((x) => { const p = progress(uid, x); return `${x.title}: ${p.done} of ${p.total} lessons (${p.pct}%)` }).join('\n'), links: [{ label: 'My Learning', to: '/dashboard/learning' }] }
  }
  if (/(start learning|continue|resume|next lesson|study now)/.test(t)) {
    const go = mine.find((x) => progress(uid!, x).pct < 100)
    return go ? { text: `Pick up with “${progress(uid!, go).next?.title}” in ${go.title}.`, links: [{ label: 'Continue learning', to: `/learn/${go.id}` }] } : { text: 'Enrol in a course first, then choose Continue Learning from your dashboard.', links: [{ label: 'Browse courses', to: '/courses' }] }
  }
  if (/(dashboard)/.test(t)) return { text: 'Your dashboard shows enrolled courses, progress, recommendations, activity and your study plan.', links: [{ label: uid ? 'Open dashboard' : 'Sign in', to: uid ? '/dashboard' : '/signin' }] }
  if (/(enrol|enroll|join|register|sign up)/.test(t)) return { text: c ? `To enrol in ${c.title}, open the course and choose ${c.price ? 'Enrol (demo checkout)' : 'Enrol Now'}. You need a student account.${c.price ? ' Payment is a demonstration: no money is collected.' : ''}` : 'Open a course, choose Enrol and confirm. You need a student account. Paid courses use a demonstration checkout: no money is collected.', links: c ? [open(c)] : [{ label: 'Browse courses', to: '/courses' }] }
  if (/(price|fee|cost|pay|how much|free)/.test(t)) {
    if (c) return { text: `${c.title} costs ${naira(c.price)}${c.price ? ' (demonstration price)' : ''}.`, links: [open(c)] }
    if (/free/.test(t)) { const f = courses.filter((x) => x.price === 0); return { text: `Free courses: ${f.map((x) => x.title).join(', ')}.`, links: f.map(open) } }
    return { text: courses.map((x) => `${x.title}: ${naira(x.price)}`).join('\n'), links: [{ label: 'All courses', to: '/courses' }] }
  }
  if (/(how long|duration|weeks|time)/.test(t) && c) return { text: `${c.title} runs about ${c.weeks} weeks at roughly ${c.hoursPerWeek} hours a week, with ${c.lessons} lessons.`, links: [open(c)] }
  if (/(instructor|teacher|taught|lecturer|who teaches)/.test(t)) return c ? { text: `${c.title} is taught by ${c.instructor} (${c.instructorRole}).`, links: [open(c)] } : { text: courses.map((x) => `${x.title}: ${x.instructor}`).join('\n') }
  if (/(categor|topics|subjects|what (do you|can i) (offer|learn))/.test(t)) return { text: `We offer courses in ${categories.join(', ')}.`, links: categories.map((k) => ({ label: k, to: `/courses?cat=${encodeURIComponent(k)}` })) }
  if (/(recommend|suggest|what should|where (do i|should i) start|best course)/.test(t)) {
    if (uid) { const r = recommend(uid); if (r.forYou.length) return { text: `${getPrefs(uid).status === 'done' ? 'Based on your saved preferences' : 'To get started'}, try ${r.forYou.map((x) => x.course.title).join(', ')}. ${r.forYou[0].why}`, links: r.forYou.map((x) => open(x.course)) } }
    const f = courses.filter((x) => x.price === 0 && x.level === 'Beginner'); return { text: `Good beginner starts are free: ${f.map((x) => x.title).join(' and ')}. Sign in and answer five quick questions for personal recommendations.`, links: f.map(open) }
  }
  if (c) return { text: `${c.title} (${c.level}, ${c.weeks} weeks, ${naira(c.price)}) with ${c.instructor}. ${c.summary}`, links: [open(c)] }
  if (topic.length) return { text: `Here are the ${topic[0].category} courses: ${topic.map((x) => x.title).join(', ')}.`, links: topic.map(open) }
  return { text: 'I am not sure about that yet. Try asking about courses, prices, enrolment, your progress, certificates or offline learning.', links: [{ label: 'Browse courses', to: '/courses' }] }
}
