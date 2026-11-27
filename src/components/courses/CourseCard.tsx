import { Link, useNavigate } from 'react-router-dom'
import { Bookmark, Clock, Gauge, Layers, Sparkles } from 'lucide-react'
import type { Course } from '../../types'
import { naira } from '../../services/courseService'
import { isEnrolled, isSaved, progress, toggleSaved } from '../../services/progressService'
import { useAuth } from '../../context/AuthContext'
import { useVersion } from '../../lib/storage'
import { useToast } from '../ui/Toast'
import CourseCover from '../ui/CourseCover'
import { Bar } from '../ui/bits'
export default function CourseCard({ c, why, level = 3 }: { c: Course; why?: string; level?: 2 | 3 }) {
  const H = level === 2 ? 'h2' : 'h3'
  const { user } = useAuth(); useVersion(); const nav = useNavigate(); const toast = useToast()
  const stu = user?.role === 'student' ? user : null
  const enrolled = !!stu && isEnrolled(stu.id, c.id), pr = enrolled ? progress(stu!.id, c) : null, saved = !!stu && isSaved(stu.id, c.id)
  const bookmark = () => {
    if (!stu) { toast('Sign in with a student account to save courses.', 'info'); nav('/signin', { state: { from: '/courses' } }); return }
    toggleSaved(stu.id, c.id); toast(saved ? 'Removed from saved courses.' : 'Saved. Find it under Saved Courses.')
  }
  return (
    <article className="card lift flex flex-col overflow-hidden">
      <div className="relative"><Link to={`/courses/${c.id}`} tabIndex={-1} aria-hidden><CourseCover category={c.category} /></Link>
        <button onClick={bookmark} aria-pressed={saved} aria-label={`${saved ? 'Remove from saved' : 'Save'}: ${c.title}`} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#123B66] shadow transition-transform hover:scale-105"><Bookmark size={18} className={saved ? 'fill-[#123B66]' : ''} /></button></div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2"><span className="tag">{c.category}</span><span className="tag">{c.level}</span>{enrolled && <span className="tag text-[var(--brand)]">Enrolled</span>}<span className="ml-auto font-bold">{naira(c.price)}</span></div>
        <H className="mt-3 text-lg font-bold leading-snug"><Link to={`/courses/${c.id}`} className="hover:underline">{c.title}</Link></H>
        <p className="mut mt-1 text-sm">{c.instructor}</p>
        <p className="mut mt-2 line-clamp-2 text-sm">{c.summary}</p>
        {why && <p className="mt-3 flex gap-2 rounded-xl bg-[var(--bg2)] p-3 text-sm"><Sparkles size={16} className="mt-0.5 shrink-0 text-[var(--brand)]" aria-hidden />{why}</p>}
        <ul className="mut mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm"><li className="flex items-center gap-1.5"><Clock size={15} aria-hidden />{c.weeks} weeks</li><li className="flex items-center gap-1.5"><Layers size={15} aria-hidden />{c.lessons} lessons</li><li className="flex items-center gap-1.5"><Gauge size={15} aria-hidden />~{c.hoursPerWeek} h/week</li></ul>
        {pr && <div className="mt-4"><div className="mb-1 flex justify-between text-xs"><span>{pr.done} of {pr.total} lessons</span><span>{pr.pct}%</span></div><Bar pct={pr.pct} label={`${c.title} progress`} /></div>}
        <div className="mt-auto flex items-center gap-2 pt-5">
          {enrolled ? <Link to={`/learn/${c.id}`} className="btn btn-p flex-1">{pr && pr.pct === 100 ? 'Review course' : 'Continue learning'}</Link> : <>
            <Link to={`/courses/${c.id}`} className="btn btn-g flex-1 whitespace-nowrap">View course</Link>
            {(!user || stu) && <Link to={`/courses/${c.id}?enrol=1`} className="btn btn-p">Enrol</Link>}</>}
        </div>
      </div></article>)
}
