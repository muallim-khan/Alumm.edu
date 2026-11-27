import { useMemo, useState } from 'react'
import { Download, Users } from 'lucide-react'
import { useVersion } from '../../lib/storage'
import { Avatar, Bar, Empty, PageHead } from '../../components/ui/bits'
import { allCourses } from '../../services/courseService'
import { learnerRows } from '../../services/staffService'
import { downloadCsv, useStaff } from './shared'
export default function Students() {
  const { user, admin } = useStaff(); useVersion(); const [q, setQ] = useState(''), [cid, setCid] = useState('All')
  const mine = allCourses().filter((c) => admin || c.ownerId === user.id), all = learnerRows(admin ? undefined : new Set(mine.map((c) => c.id)))
  const rows = useMemo(() => all.filter((r) => (cid === 'All' || r.course.id === cid) && `${r.user.name} ${r.user.email} ${r.course.title}`.toLowerCase().includes(q.toLowerCase())), [all.length, q, cid, admin])
  return (<div><PageHead title={admin ? 'Student progress' : 'My students'} sub="Learners and their real progress, one row per course enrolment.">
    <button className="btn btn-g" disabled={!rows.length} onClick={() => downloadCsv('alumm-student-progress.csv', [['Student', 'Email', 'Course', 'Lessons done', 'Total lessons', 'Progress %', 'Enrolled'], ...rows.map((r) => [r.user.name, r.user.email, r.course.title, r.p.done, r.p.total, r.p.pct, new Date(r.at).toLocaleDateString('en-NG')])])}><Download size={18} aria-hidden />Download CSV</button></PageHead>
    <div className="grid gap-3 sm:grid-cols-[1fr_16rem]"><div><label htmlFor="sq" className="sr-only">Search students</label><input id="sq" type="search" className="field" placeholder="Search by name, email or course" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div><label htmlFor="sc" className="sr-only">Course</label><select id="sc" className="field" value={cid} onChange={(e) => setCid(e.target.value)}><option value="All">All courses</option>{mine.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div></div>
    <p role="status" className="mut mt-4 text-sm">{rows.length} {rows.length === 1 ? 'enrolment' : 'enrolments'}</p>
    {rows.length ? <ul className="mt-3 space-y-3">{rows.map((r) => <li key={r.user.id + r.course.id} className="card flex flex-wrap items-center gap-4 p-4"><Avatar name={r.user.name} size={40} /><div className="min-w-0 flex-1 basis-48"><p className="truncate font-semibold">{r.user.name}</p><p className="mut truncate text-sm">{r.user.email}</p></div><div className="min-w-0 flex-1 basis-48"><p className="truncate text-sm font-medium">{r.course.title}</p><p className="mut text-xs">Enrolled {new Date(r.at).toLocaleDateString('en-NG')}{r.p.last ? ` · Last lesson ${new Date(r.p.last).toLocaleDateString('en-NG')}` : ''}</p></div>
      <div className="w-40"><div className="mb-1 flex justify-between text-xs"><span>{r.p.done}/{r.p.total} lessons</span><span>{r.p.pct}%</span></div><Bar pct={r.p.pct} label={`${r.user.name} in ${r.course.title}`} /></div></li>)}</ul>
      : <div className="mt-4"><Empty icon={Users} title="No learners to show" text={all.length ? 'Nothing matches your search.' : admin ? 'No student has enrolled yet. You can load sample learners from the overview.' : 'No student has enrolled in your courses yet.'} /></div>}</div>)
}
