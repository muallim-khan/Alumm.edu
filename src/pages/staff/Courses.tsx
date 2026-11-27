import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Eye, EyeOff, Pencil, PlusCircle, Trash2, Users } from 'lucide-react'
import { useVersion } from '../../lib/storage'
import { useToast } from '../../components/ui/Toast'
import Modal from '../../components/ui/Modal'
import { Bar, Empty, PageHead } from '../../components/ui/bits'
import { allCourses, deleteCourse, isBuiltIn, naira, setCourseStatus } from '../../services/courseService'
import { listUsers } from '../../services/authService'
import { courseStats, learnerRows } from '../../services/staffService'
import type { Course } from '../../types'
import { StatusTag, useStaff } from './shared'
export default function Courses() {
  const { user, admin, base } = useStaff(); useVersion(); const toast = useToast()
  const [ask, setAsk] = useState<{ c: Course; kind: 'status' | 'delete' } | null>(null), [view, setView] = useState<Course | null>(null)
  const mine = allCourses().filter((c) => admin || c.ownerId === user.id), rows = learnerRows(), owners = Object.fromEntries(listUsers().map((u) => [u.id, u.name]))
  const run = () => {
    if (!ask) return; const { c, kind } = ask
    if (kind === 'delete') { deleteCourse(c.id); toast(`“${c.title}” was deleted.`, 'info') }
    else { const to = c.status === 'draft' ? 'published' : 'draft'; setCourseStatus(c.id, to); toast(to === 'published' ? `“${c.title}” is now live for students.` : `“${c.title}” is hidden from students.`) }
    setAsk(null)
  }
  return (<div><PageHead title={admin ? 'All courses' : 'My courses'} sub="Create, edit, publish and remove courses. Only published courses appear to students."><Link to={`${base}/courses/new`} className="btn btn-p"><PlusCircle size={18} aria-hidden />New course</Link></PageHead>
    {mine.length ? <ul className="space-y-3">{mine.map((c) => { const s = courseStats(rows, c.id); return (
      <li key={c.id} className="card p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold">{c.title}</h2><StatusTag s={c.status} /></div>
        <p className="mut text-sm">{c.category} · {c.level} · {c.weeks} weeks · {naira(c.price)} · {c.lessons} lessons{admin && ` · Owner: ${c.ownerId ? owners[c.ownerId] ?? 'Unknown' : 'Unassigned'}`}</p></div>
        <div className="w-44"><div className="mb-1 flex justify-between text-xs"><span>{s.enrolled} enrolled</span><span>{s.avg}% avg</span></div><Bar pct={s.avg} label={`${c.title} average progress`} /></div></div>
        <div className="mt-4 flex flex-wrap gap-2"><Link to={`${base}/courses/${c.id}`} className="btn btn-p !min-h-10"><Pencil size={16} aria-hidden />Edit</Link>
          <button className="btn btn-g !min-h-10" onClick={() => c.status === 'draft' ? (setCourseStatus(c.id, 'published'), toast(`“${c.title}” is now live for students.`)) : setAsk({ c, kind: 'status' })}>{c.status === 'draft' ? <><Eye size={16} aria-hidden />Publish</> : <><EyeOff size={16} aria-hidden />Unpublish</>}</button>
          <button className="btn btn-g !min-h-10" onClick={() => setView(c)}><Users size={16} aria-hidden />Learners ({s.enrolled})</button>
          {c.status !== 'draft' && <Link to={`/courses/${c.id}`} className="btn btn-g !min-h-10">View as student</Link>}
          <button className="btn btn-g !min-h-10" disabled={isBuiltIn(c.id)} title={isBuiltIn(c.id) ? 'Built-in demo courses can be unpublished but not deleted' : undefined} onClick={() => setAsk({ c, kind: 'delete' })}><Trash2 size={16} aria-hidden />Delete</button></div></li>) })}</ul>
      : <Empty icon={BookOpen} title="No courses yet" text="Create a course, add its lessons, then publish it." to={`${base}/courses/new`} cta="Create a course" />}
    {ask && <Modal title={ask.kind === 'delete' ? 'Delete this course?' : 'Hide this course from students?'} onClose={() => setAsk(null)}>
      <p className="mut mt-3">{ask.kind === 'delete' ? `“${ask.c.title}” and its lessons will be removed permanently.` : `“${ask.c.title}” will disappear from the catalogue. Students already enrolled will not see it until you publish it again.`} {courseStats(rows, ask.c.id).enrolled > 0 && <strong className="text-[var(--text)]">{courseStats(rows, ask.c.id).enrolled} learner(s) are enrolled.</strong>}</p>
      <div className="mt-6 flex gap-3"><button className="btn btn-p" onClick={run}>{ask.kind === 'delete' ? 'Delete course' : 'Unpublish'}</button><button className="btn btn-g" onClick={() => setAsk(null)}>Cancel</button></div></Modal>}
    {view && <Modal title={`Learners: ${view.title}`} wide onClose={() => setView(null)}>{(() => { const r = rows.filter((x) => x.course.id === view.id); return r.length ? <ul className="mt-4 divide-y divide-[var(--line)]">{r.map((x) => <li key={x.user.id} className="flex items-center gap-3 py-3"><span className="min-w-0 flex-1"><span className="block font-medium">{x.user.name}</span><span className="mut text-sm">{x.user.email}</span></span><span className="w-32"><Bar pct={x.p.pct} label={`${x.user.name} progress`} /></span><span className="w-12 text-right text-sm font-semibold">{x.p.pct}%</span></li>)}</ul> : <p className="mut mt-4">No learners are enrolled yet.</p> })()}</Modal>}
  </div>)
}
