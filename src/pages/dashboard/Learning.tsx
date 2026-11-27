import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useVersion } from '../../lib/storage'
import { courses } from '../../services/courseService'
import { isEnrolled, moduleProgress, outstanding, progress } from '../../services/progressService'
import CourseCover from '../../components/ui/CourseCover'
import { Bar, Empty, ModuleBar, PageHead } from '../../components/ui/bits'
export default function Learning() {
  const { user } = useAuth(); useVersion(); const [tab, setTab] = useState<'all' | 'going' | 'done'>('all')
  const mine = courses.filter((c) => isEnrolled(user!.id, c.id)).map((c) => ({ c, p: progress(user!.id, c) })).filter((x) => tab === 'all' || (tab === 'done' ? x.p.pct === 100 : x.p.pct < 100))
  return (<div><PageHead title="My Learning" sub="Everything you are enrolled in, with your real progress." />
    <div className="mb-5 flex gap-2" role="tablist" aria-label="Filter courses">{([['all', 'All'], ['going', 'In progress'], ['done', 'Completed']] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className="tab" onClick={() => setTab(k)}>{l}</button>)}</div>
    {mine.length ? <div className="grid gap-4 md:grid-cols-2">{mine.map(({ c, p }) => <article key={c.id} className="card lift overflow-hidden"><CourseCover category={c.category} /><div className="p-5"><h2 className="text-lg font-bold">{c.title}</h2><p className="mut text-sm">{c.instructor}</p>
      <div className="mt-3"><div className="mb-1 flex justify-between text-sm"><span>{p.done} of {p.total} lessons</span><span>{p.pct}%</span></div><Bar pct={p.pct} label={`${c.title} progress`} /></div>
      {(() => { const mp = moduleProgress(user!.id, c), left = outstanding(user!.id, c), doneMods = mp.filter((m) => m.pct === 100).length; return <>
        <div className="mt-3"><ModuleBar mods={mp} /><p className="mut mt-1 text-xs">{doneMods} of {mp.length} modules complete</p></div>
        <details className="group mt-3 rounded-xl border border-[var(--line)]"><summary className="flex min-h-11 cursor-pointer items-center justify-between px-3 text-sm font-semibold">Modules and what is left<span className="mut text-xs font-normal">{left.length} {left.length === 1 ? 'lesson' : 'lessons'} to go</span></summary>
          <div className="space-y-3 border-t border-[var(--line)] p-3"><ul className="space-y-2">{mp.map((m) => <li key={m.id} className="text-sm"><div className="flex justify-between gap-2"><span>Module {m.index}: {m.title}</span><span className="mut shrink-0">{m.done}/{m.total}</span></div><div className="mt-1"><Bar pct={m.pct} label={`Module ${m.index} progress`} /></div></li>)}</ul>
            {left.length > 0 && <div><p className="text-sm font-semibold">Still to do</p><ul className="mt-1 space-y-1">{left.slice(0, 4).map((l) => <li key={l.id}><Link to={`/learn/${c.id}/${l.id}`} className="flex justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-[var(--bg2)]"><span>{l.title}</span><span className="mut shrink-0">{l.minutes} min</span></Link></li>)}{left.length > 4 && <li className="mut px-2 text-xs">and {left.length - 4} more</li>}</ul></div>}</div></details></>})()}
      <p className="mut mt-3 text-sm">{p.next ? `Next: ${p.next.title}` : 'Course completed'}</p><div className="mt-4 flex gap-2"><Link to={`/learn/${c.id}`} className="btn btn-p flex-1">{p.pct === 100 ? 'Review course' : 'Continue Learning'}</Link><Link to={`/courses/${c.id}`} className="btn btn-g">Details</Link></div></div></article>)}</div>
      : <Empty icon={BookOpen} title={tab === 'all' ? 'No courses yet' : 'Nothing here yet'} text={tab === 'all' ? 'Find a course you like and enrol. It will appear here with your progress.' : 'Courses will appear here as your progress changes.'} to="/dashboard/discover" cta="Discover courses" />}</div>)
}
