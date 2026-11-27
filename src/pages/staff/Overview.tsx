import { Link } from 'react-router-dom'
import { BookOpen, CheckCircle2, GraduationCap, PlusCircle, TrendingUp, UserPlus, Users } from 'lucide-react'
import { useVersion } from '../../lib/storage'
import { useToast } from '../../components/ui/Toast'
import { Avatar, Bar, Empty, PageHead, firstName } from '../../components/ui/bits'
import { allCourses } from '../../services/courseService'
import { listUsers } from '../../services/authService'
import { activeLearners, clearSamples, courseStats, hasSamples, learnerRows, loadSamples } from '../../services/staffService'
import { StatusTag, useStaff } from './shared'
export default function Overview() {
  const { user, admin, base } = useStaff(); useVersion(); const toast = useToast()
  const all = allCourses(), mine = admin ? all : all.filter((c) => c.ownerId === user.id), rows = learnerRows(admin ? undefined : new Set(mine.map((c) => c.id)))
  const users = listUsers(), learners = new Set(rows.map((r) => r.user.id)).size, done = rows.filter((r) => r.p.pct === 100).length, avg = rows.length ? Math.round(rows.reduce((n, r) => n + r.p.pct, 0) / rows.length) : 0
  const stats = admin ? [[Users, users.filter((u) => u.role === 'student').length, 'Students'], [GraduationCap, users.filter((u) => u.role === 'instructor').length, 'Instructors'], [BookOpen, all.length, `Courses (${all.filter((c) => c.status !== 'draft').length} published)`], [TrendingUp, rows.length, 'Enrolments'], [CheckCircle2, done, 'Completions'], [Users, activeLearners(), 'Active learners (7 days)']] as const
    : [[BookOpen, mine.length, 'My courses'], [Users, learners, 'Learners'], [TrendingUp, `${avg}%`, 'Average progress'], [CheckCircle2, done, 'Completions']] as const
  const quiet = [...rows].sort((a, b) => a.p.pct - b.p.pct).slice(0, 5)
  return (<div><PageHead title={admin ? 'Administration' : 'Instructor overview'} sub={`Welcome, ${firstName(user.name)}. Everything here is computed from saved data.`}>
    <div className="flex flex-wrap gap-2"><Link to={`${base}/courses/new`} className="btn btn-p"><PlusCircle size={18} aria-hidden />New course</Link>{admin && <Link to="/admin/users?add=1" className="btn btn-g"><UserPlus size={18} aria-hidden />Add user</Link>}</div></PageHead>
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">{stats.map(([I, n, l]) => <li key={l} className="card p-5"><I className="text-[var(--brand)]" size={22} aria-hidden /><p className="mt-3 text-3xl font-extrabold">{n}</p><p className="mut text-sm">{l}</p></li>)}</ul>
    <section className="mt-8" aria-labelledby="perf"><h2 id="perf" className="mb-3 text-xl font-bold">{admin ? 'Course performance' : 'My courses'}</h2>
      {mine.length ? <ul className="space-y-3">{mine.map((c) => { const s = courseStats(rows, c.id); return <li key={c.id} className="card flex flex-wrap items-center gap-4 p-4"><div className="min-w-0 flex-1"><p className="font-semibold">{c.title} <StatusTag s={c.status} /></p><p className="mut text-sm">{s.enrolled} enrolled · {s.completed} completed</p></div><div className="w-40"><div className="mb-1 flex justify-between text-xs"><span>Avg progress</span><span>{s.avg}%</span></div><Bar pct={s.avg} label={`${c.title} average progress`} /></div><Link to={`${base}/courses/${c.id}`} className="btn btn-g !min-h-10">Edit</Link></li> })}</ul>
        : <Empty icon={BookOpen} title="You have no courses yet" text="Create your first course. Add modules and lessons, then publish it for students." to={`${base}/courses/new`} cta="Create a course" />}</section>
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      {admin ? <section className="card p-6" aria-labelledby="rs"><h2 id="rs" className="text-xl font-bold">Recent sign-ups</h2><ul className="mt-4 space-y-3">{users.slice(0, 5).map((u) => <li key={u.id} className="flex items-center gap-3"><Avatar name={u.name} size={36} /><span className="min-w-0 flex-1"><span className="block truncate font-medium">{u.name}</span><span className="mut block truncate text-sm">{u.email}</span></span><span className="tag capitalize">{u.role}</span></li>)}</ul></section>
        : <section className="card p-6" aria-labelledby="nq"><h2 id="nq" className="text-xl font-bold">Learners to check in on</h2>{quiet.length ? <ul className="mt-4 space-y-3">{quiet.map((r) => <li key={r.user.id + r.course.id} className="flex items-center gap-3"><Avatar name={r.user.name} size={36} /><span className="min-w-0 flex-1"><span className="block truncate font-medium">{r.user.name}</span><span className="mut block truncate text-sm">{r.course.title}</span></span><span className="text-sm font-semibold">{r.p.pct}%</span></li>)}</ul> : <p className="mut mt-4 rounded-xl bg-[var(--bg2)] p-4 text-sm">No learners are enrolled in your courses yet.</p>}</section>}
      {admin && <section className="card p-6" aria-labelledby="sm"><h2 id="sm" className="text-xl font-bold">Sample learners</h2><p className="mut mt-2 text-sm">Load five clearly labelled sample students (sample1 to sample5 @alumm.example, password Demo@1234) with progress in two courses each, so every screen has data to review. Remove them at any time.</p>
        <button className="btn btn-g mt-4" onClick={async () => { if (hasSamples()) { clearSamples(user.id); toast('Sample learners removed.', 'info') } else { await loadSamples(); toast('Sample learners loaded.') } }}>{hasSamples() ? 'Remove sample learners' : 'Load sample learners'}</button></section>}
    </div></div>)
}
