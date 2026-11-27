import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Award, BookOpen, CalendarDays, CheckCircle2, Flame, GraduationCap, Sparkles, Trophy } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useVersion, dayKey } from '../../lib/storage'
import { courses, moduleOf, naira } from '../../services/courseService'
import { activityByDay, isEnrolled, moduleProgress, progress, savedIds } from '../../services/progressService'
import { badges, certificates, streaks } from '../../services/achievementService'
import { recommend } from '../../services/recommendationService'
import { getPlan, minutesThisWeek, parseKey, weekDates, DAYS } from '../../services/plannerService'
import { getPrefs } from '../../services/onboardingService'
import CourseCard from '../../components/courses/CourseCard'
import CourseCover from '../../components/ui/CourseCover'
import { Avatar, Bar, Empty, ModuleBar, Ring, firstName } from '../../components/ui/bits'
function Section({ title, action, children, id }: { title: string; action?: ReactNode; children: ReactNode; id?: string }) {
  return <section id={id} className="mt-10 scroll-mt-24"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-bold">{title}</h2>{action}</div>{children}</section>
}
export default function Overview() {
  const { user } = useAuth(); useVersion(); const uid = user!.id, loc = useLocation(); const [tab, setTab] = useState<'explore' | 'popular'>('popular')
  const mine = courses.filter((c) => isEnrolled(uid, c.id)).map((c) => ({ c, p: progress(uid, c) }))
  const going = mine.filter((x) => x.p.pct < 100), done = mine.filter((x) => x.p.pct === 100), bd = badges(uid), unlocked = bd.filter((b) => b.unlocked), certs = certificates(uid)
  const rec = recommend(uid), prefs = getPrefs(uid), plan = getPlan(uid), st = streaks(uid), act = activityByDay(uid), week = weekDates()
  const goalMin = plan.goalHours * 60, mins = minutesThisWeek(uid), counts = week.map((k) => act[k] ?? 0), max = Math.max(1, ...counts)
  const today = dayKey(new Date()), upcoming = plan.sessions.filter((s) => s.date >= today && !s.done).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3)
  const saved = savedIds(uid).map((id) => courses.find((c) => c.id === id)!).filter(Boolean)
  const h = new Date().getHours(), greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
  useEffect(() => { if (loc.hash === '#recommended') setTimeout(() => document.getElementById('recommended')?.scrollIntoView({ behavior: 'smooth' }), 150) }, [loc.hash])
  const stats = [[BookOpen, mine.length, 'Enrolled courses'], [Flame, going.length, 'In progress'], [CheckCircle2, done.length, 'Completed'], [Trophy, unlocked.length, 'Achievements']] as const
  const list = tab === 'explore' ? rec.explore : rec.popular
  return (<div>
    <div className="card relative overflow-hidden p-6 sm:p-8"><div aria-hidden className="deco absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-20 blur-2xl" style={{ background: 'var(--accent)' }} />
      <div className="relative flex flex-wrap items-center justify-between gap-6"><div className="flex items-center gap-4"><Avatar name={user!.name} size={56} /><div><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{greet}, {firstName(user!.name)}!</h1><p className="mut">Ready to make progress on your learning goals?</p><p className="mut mt-1 text-sm">{new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></div>
        <div className="flex items-center gap-4"><Ring pct={goalMin ? Math.round((mins / goalMin) * 100) : 0} label="Weekly learning target" /><div><p className="font-semibold">Weekly target</p><p className="mut text-sm">{mins} of {goalMin} min this week</p><Link to="/dashboard/planner" className="text-sm font-semibold underline">Adjust plan</Link></div></div></div></div>
    {prefs.status === 'skipped' && <div className="card mt-4 flex flex-wrap items-center gap-3 p-4 !shadow-none"><Sparkles className="text-[var(--brand)]" aria-hidden /><p className="flex-1">Personalise your recommendations with five quick questions.</p><Link to="/onboarding?edit=1" className="btn btn-p !min-h-10">Personalise now</Link></div>}
    <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">{stats.map(([I, n, l]) => <li key={l} className="card p-5"><I className="text-[var(--brand)]" size={22} aria-hidden /><p className="mt-3 text-3xl font-extrabold">{n}</p><p className="mut text-sm">{l}</p></li>)}</ul>
    <Section title="Continue learning" action={<Link to="/dashboard/learning" className="text-sm font-semibold underline">All my courses</Link>}>
      {going.length ? <div className="grid gap-4 md:grid-cols-2">{going.map(({ c, p }) => <article key={c.id} className="card lift flex overflow-hidden"><div className="hidden w-32 shrink-0 sm:block"><div className="h-full [&>div]:h-full"><CourseCover category={c.category} /></div></div>
        <div className="flex-1 p-4"><h3 className="font-bold leading-snug">{c.title}</h3><p className="mut text-sm">{c.instructor}</p><div className="mt-3"><div className="mb-1 flex justify-between text-xs"><span>{p.done} of {p.total} lessons</span><span>{p.pct}%</span></div><Bar pct={p.pct} label={`${c.title} progress`} /></div>
          <div className="mt-3"><ModuleBar mods={moduleProgress(uid, c)} /></div><p className="mut mt-2 text-sm">Module {c.curriculum.indexOf(moduleOf(c, p.next!.id)!) + 1} of {c.curriculum.length} · Next: {p.next?.title}</p><Link to={`/learn/${c.id}`} className="btn btn-p mt-3 !min-h-10 w-full">Continue Learning</Link></div></article>)}</div>
        : <Empty icon={GraduationCap} title={mine.length ? 'All your courses are complete' : 'Start your first course'} text={mine.length ? 'Explore something new to keep the momentum going.' : 'Discover a course, enrol, and your lessons will appear here with your progress.'} to="/dashboard/discover" cta="Discover courses" />}</Section>
    <Section id="recommended" title="Recommended for you" action={<Link to="/onboarding?edit=1" className="text-sm font-semibold underline">Edit preferences</Link>}>
      {rec.note && <p className="mut mb-3 text-sm">{rec.note}</p>}{!rec.has && <p className="mut mb-3 text-sm">These are popular starting points. Personalise your preferences for recommendations that fit you.</p>}
      {rec.forYou.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rec.forYou.map((r) => <CourseCard key={r.course.id} c={r.course} why={r.why} />)}</div> : <Empty icon={Sparkles} title="No new courses to recommend" text="You are enrolled in everything that matches your preferences." to="/dashboard/discover" cta="Browse all courses" />}
      <div className="mt-8 flex gap-2" role="tablist" aria-label="More ideas">{([['popular', 'Popular starting points'], ['explore', 'Explore something new']] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className="tab" onClick={() => setTab(k)}>{l}</button>)}</div>
      <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.length ? list.map((r) => <CourseCard key={r.course.id} c={r.course} why={r.why} />) : <p className="mut">Nothing new here yet. Check back after you explore more courses.</p>}</div></Section>
    <div className="mt-10 grid gap-6 lg:grid-cols-2">
      <section aria-labelledby="act" className="card p-6"><h2 id="act" className="text-xl font-bold">Learning activity</h2><p className="mut text-sm">Lessons you completed this week</p>
        {counts.some(Boolean) ? <div className="mt-5 flex h-36 items-end gap-2" role="img" aria-label={`Lessons completed per day this week: ${counts.join(', ')}`}>{counts.map((n, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1"><span className="text-xs">{n || ''}</span><div className="grow w-full rounded-t-lg" style={{ height: `${(n / max) * 100}%`, minHeight: n ? 6 : 3, background: n ? 'var(--brand)' : 'var(--line)' }} /><span className="mut text-xs">{DAYS[(i + 1) % 7]}</span></div>)}</div> : <p className="mut mt-5 rounded-xl bg-[var(--bg2)] p-4 text-sm">No lessons completed yet this week. Finish a lesson and your activity will show here.</p>}
        <p className="mt-4 flex items-center gap-2 text-sm"><Flame size={16} className="text-[var(--brand)]" aria-hidden />Current streak: <strong>{st.current} {st.current === 1 ? 'day' : 'days'}</strong> · Longest: <strong>{st.longest}</strong></p></section>
      <section aria-labelledby="plan" className="card p-6"><div className="flex items-center justify-between"><h2 id="plan" className="text-xl font-bold">Upcoming study plan</h2><Link to="/dashboard/planner" className="btn btn-g !min-h-9 text-sm">Open planner</Link></div>
        {upcoming.length ? <ul className="mt-4 space-y-3">{upcoming.map((s) => <li key={s.id} className="flex items-center gap-3 rounded-xl bg-[var(--bg2)] p-3"><CalendarDays size={18} className="text-[var(--brand)]" aria-hidden /><span className="flex-1"><span className="block font-medium">{s.title}</span><span className="mut text-sm">{parseKey(s.date).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })} · {s.minutes} min</span></span></li>)}</ul> : <p className="mut mt-4 rounded-xl bg-[var(--bg2)] p-4 text-sm">No sessions planned. Open the planner to set your weekly goal and schedule study time.</p>}</section></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <section aria-labelledby="ach" className="card p-6"><div className="flex items-center justify-between"><h2 id="ach" className="text-xl font-bold">Recent achievements</h2><Link to="/dashboard/achievements" className="text-sm font-semibold underline">All badges</Link></div>
        {unlocked.length ? <ul className="mt-4 space-y-3">{unlocked.slice(-3).reverse().map((b) => <li key={b.id} className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--brand)] text-[var(--on-brand)]"><Trophy size={18} aria-hidden /></span><span><span className="block font-semibold">{b.title}</span><span className="mut text-sm">{b.desc}</span></span></li>)}</ul> : <p className="mut mt-4 rounded-xl bg-[var(--bg2)] p-4 text-sm">Badges unlock as you learn. Enrol in a course to earn your first one.</p>}</section>
      <section aria-labelledby="cert" className="card p-6"><div className="flex items-center justify-between"><h2 id="cert" className="text-xl font-bold">Certificates</h2><Link to="/dashboard/certificates" className="text-sm font-semibold underline">View all</Link></div>
        {certs.length ? <ul className="mt-4 space-y-3">{certs.map((x) => <li key={x.ref} className="flex items-center gap-3"><Award className="text-[var(--brand)]" aria-hidden />{x.course.title}</li>)}</ul> : <p className="mut mt-4 rounded-xl bg-[var(--bg2)] p-4 text-sm">Finish every lesson in a course to unlock its demonstration certificate.</p>}</section></div>
    {saved.length > 0 && <Section title="Saved courses" action={<Link to="/dashboard/saved" className="text-sm font-semibold underline">See all</Link>}><ul className="grid gap-3 sm:grid-cols-2">{saved.slice(0, 4).map((c) => <li key={c.id}><Link to={`/courses/${c.id}`} className="card lift flex items-center justify-between gap-3 p-4"><span className="font-medium">{c.title}</span><span className="mut text-sm">{naira(c.price)}</span></Link></li>)}</ul></Section>}
  </div>)
}
