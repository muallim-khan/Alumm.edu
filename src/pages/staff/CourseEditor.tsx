import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'
import { PageHead } from '../../components/ui/bits'
import { categories, findCourse, saveCourse } from '../../services/courseService'
import { listUsers } from '../../services/authService'
import { GOALS, INTERESTS } from '../../services/onboardingService'
import { uid } from '../../services/plannerService'
import type { Course, Level } from '../../types'
import { useStaff } from './shared'
type L = { id: string; title: string; summary: string; minutes: number; points: string }
type M = { id: string; title: string; lessons: L[] }
const lines = (t: string) => t.split('\n').map((x) => x.trim()).filter(Boolean)
const blankLesson = (): L => ({ id: uid(), title: '', summary: '', minutes: 10, points: '' })
export default function CourseEditor() {
  const { id } = useParams(); const { user, admin, base } = useStaff(); const nav = useNavigate(); const toast = useToast()
  const ex = id ? findCourse(id) : undefined
  const [f, setF] = useState(() => ({ title: ex?.title ?? '', category: ex?.category ?? '', level: (ex?.level ?? 'Beginner') as Level, weeks: ex?.weeks ?? 6, hours: ex?.hoursPerWeek ?? 3, price: ex?.price ?? 0, instructor: ex?.instructor ?? (admin ? '' : user.name), summary: ex?.summary ?? '', overview: ex?.overview ?? '',
    outcomes: (ex?.learningOutcomes ?? []).join('\n'), prereq: (ex?.prerequisites ?? []).join('\n'), audience: (ex?.audience ?? []).join('\n'), interests: ex?.interests ?? [], goals: ex?.goals ?? [], status: (ex?.status ?? 'draft') as Course['status'], owner: ex?.ownerId ?? (admin ? '' : user.id) }))
  const [mods, setMods] = useState<M[]>(() => ex ? ex.curriculum.map((m) => ({ id: m.id, title: m.title, lessons: m.lessons.map((l) => ({ id: l.id, title: l.title, summary: l.summary, minutes: l.minutes, points: l.points.join('\n') })) })) : [{ id: uid(), title: '', lessons: [blankLesson()] }])
  const [err, setErr] = useState<Record<string, string>>({})
  if (id && !ex) return <p className="mut">That course no longer exists. <Link to={`${base}/courses`} className="underline">Back to courses</Link></p>
  if (ex && !admin && ex.ownerId !== user.id) return <p role="alert" className="err">You can only edit courses you own. <Link to={`${base}/courses`} className="underline">Back to courses</Link></p>
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF({ ...f, [k]: v })
  const tog = (k: 'interests' | 'goals', v: string) => set(k, f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v])
  const upM = (mi: number, p: Partial<M>) => setMods(mods.map((m, i) => (i === mi ? { ...m, ...p } : m)))
  const upL = (mi: number, li: number, p: Partial<L>) => upM(mi, { lessons: mods[mi].lessons.map((l, i) => (i === li ? { ...l, ...p } : l)) })
  const save = (status: Course['status']) => {
    const e: Record<string, string> = {}
    if (f.title.trim().length < 3) e.title = 'Enter a course title (at least 3 characters).'
    if (!f.category.trim()) e.category = 'Choose or type a category.'
    if (!(f.weeks >= 1 && f.weeks <= 52)) e.weeks = 'Weeks must be between 1 and 52.'
    if (!(f.hours >= 1 && f.hours <= 40)) e.hours = 'Hours per week must be between 1 and 40.'
    if (!(f.price >= 0)) e.price = 'Price cannot be negative.'
    if (!f.instructor.trim()) e.instructor = 'Enter the instructor’s name.'
    if (f.summary.trim().length < 10) e.summary = 'Write a short summary (at least 10 characters).'
    if (!lines(f.outcomes).length) e.outcomes = 'Add at least one learning outcome, one per line.'
    if (mods.some((m) => !m.title.trim() || !m.lessons.length || m.lessons.some((l) => !l.title.trim() || !(l.minutes >= 1)))) e.curriculum = 'Every module needs a title and at least one lesson, and every lesson needs a title and minutes.'
    setErr(e); if (Object.keys(e).length) { toast('Please fix the highlighted fields.', 'err'); return }
    const slug = f.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
    const c: Course = { id: ex?.id ?? `${slug}-${uid().slice(-4)}`, title: f.title.trim(), category: f.category.trim(), level: f.level, weeks: Number(f.weeks), price: Number(f.price), instructor: f.instructor.trim(), instructorRole: ex?.instructorRole ?? 'Instructor', summary: f.summary.trim(),
      overview: f.overview.trim() || f.summary.trim(), modules: 0, lessons: 0, hoursPerWeek: Number(f.hours), featured: ex?.featured ?? false, interests: f.interests, goals: f.goals, learningOutcomes: lines(f.outcomes), prerequisites: lines(f.prereq), audience: lines(f.audience), faqs: ex?.faqs ?? [],
      status, ownerId: admin ? f.owner || undefined : user.id, curriculum: mods.map((m) => ({ id: m.id, title: m.title.trim(), lessons: m.lessons.map((l) => ({ id: l.id, title: l.title.trim(), summary: l.summary.trim() || l.title.trim(), minutes: Number(l.minutes), points: lines(l.points) })) })) }
    saveCourse(c); toast(status === 'published' ? 'Course saved and published.' : 'Course saved as a draft.'); nav(`${base}/courses`)
  }
  const E = (k: string) => err[k] && <p role="alert" className="err mt-1 text-sm">{err[k]}</p>
  const lab = 'mb-1.5 block font-medium'
  const card = 'card p-6'
  return (<div className="max-w-4xl"><Link to={`${base}/courses`} className="mut mb-3 inline-flex items-center gap-1 text-sm hover:underline"><ArrowLeft size={16} aria-hidden />Back to courses</Link>
    <PageHead title={ex ? 'Edit course' : 'New course'} sub="Fill in the details, build the curriculum, then save as a draft or publish." />
    <form onSubmit={(e) => { e.preventDefault(); save(f.status) }} noValidate className="space-y-6">
      <section className={card} aria-labelledby="d1"><h2 id="d1" className="text-xl font-bold">Course details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><label htmlFor="ce-t" className={lab}>Title</label><input id="ce-t" className="field" value={f.title} aria-invalid={!!err.title} onChange={(e) => set('title', e.target.value)} />{E('title')}</div>
          <div><label htmlFor="ce-c" className={lab}>Category</label><input id="ce-c" list="cats" className="field" value={f.category} aria-invalid={!!err.category} onChange={(e) => set('category', e.target.value)} /><datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>{E('category')}</div>
          <div><label htmlFor="ce-l" className={lab}>Level</label><select id="ce-l" className="field" value={f.level} onChange={(e) => set('level', e.target.value as Level)}>{['Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l}>{l}</option>)}</select></div>
          <div><label htmlFor="ce-w" className={lab}>Duration (weeks)</label><input id="ce-w" type="number" className="field" value={f.weeks} aria-invalid={!!err.weeks} onChange={(e) => set('weeks', Number(e.target.value))} />{E('weeks')}</div>
          <div><label htmlFor="ce-h" className={lab}>Hours per week</label><input id="ce-h" type="number" className="field" value={f.hours} aria-invalid={!!err.hours} onChange={(e) => set('hours', Number(e.target.value))} />{E('hours')}</div>
          <div><label htmlFor="ce-p" className={lab}>Price (₦, 0 for free)</label><input id="ce-p" type="number" className="field" value={f.price} aria-invalid={!!err.price} onChange={(e) => set('price', Number(e.target.value))} />{E('price')}</div>
          <div><label htmlFor="ce-i" className={lab}>Instructor name</label><input id="ce-i" className="field" value={f.instructor} aria-invalid={!!err.instructor} onChange={(e) => set('instructor', e.target.value)} />{E('instructor')}</div>
          {admin && <div className="sm:col-span-2"><label htmlFor="ce-o" className={lab}>Course owner (can edit this course)</label><select id="ce-o" className="field" value={f.owner} onChange={(e) => set('owner', e.target.value)}><option value="">Unassigned (admin only)</option>{listUsers().filter((u) => u.role === 'instructor').map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>}
          <div className="sm:col-span-2"><label htmlFor="ce-s" className={lab}>Short summary</label><input id="ce-s" className="field" value={f.summary} aria-invalid={!!err.summary} onChange={(e) => set('summary', e.target.value)} />{E('summary')}</div>
          <div className="sm:col-span-2"><label htmlFor="ce-ov" className={lab}>Overview</label><textarea id="ce-ov" rows={3} className="field" value={f.overview} onChange={(e) => set('overview', e.target.value)} /></div>
          <div><label htmlFor="ce-out" className={lab}>Learning outcomes <span className="mut font-normal">(one per line)</span></label><textarea id="ce-out" rows={4} className="field" value={f.outcomes} aria-invalid={!!err.outcomes} onChange={(e) => set('outcomes', e.target.value)} />{E('outcomes')}</div>
          <div><label htmlFor="ce-pre" className={lab}>Prerequisites <span className="mut font-normal">(one per line)</span></label><textarea id="ce-pre" rows={4} className="field" value={f.prereq} onChange={(e) => set('prereq', e.target.value)} /></div>
          <div className="sm:col-span-2"><label htmlFor="ce-au" className={lab}>Who should take it <span className="mut font-normal">(one per line)</span></label><textarea id="ce-au" rows={3} className="field" value={f.audience} onChange={(e) => set('audience', e.target.value)} /></div></div></section>
      <section className={card} aria-labelledby="d2"><h2 id="d2" className="text-xl font-bold">Recommendation tags</h2><p className="mut mt-1 text-sm">These help match the course to students’ interests and goals.</p>
        <fieldset className="mt-4"><legend className="mb-2 font-medium">Interest areas</legend><div className="flex flex-wrap gap-2">{INTERESTS.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={f.interests.includes(v)} onClick={() => tog('interests', v)}>{l}</button>)}</div></fieldset>
        <fieldset className="mt-4"><legend className="mb-2 font-medium">Learner goals it supports</legend><div className="flex flex-wrap gap-2">{GOALS.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={f.goals.includes(v)} onClick={() => tog('goals', v)}>{l}</button>)}</div></fieldset></section>
      <section className={card} aria-labelledby="d3"><h2 id="d3" className="text-xl font-bold">Curriculum</h2><p className="mut mt-1 text-sm">The first lesson of the first module is open to preview. Others unlock in order after enrolment.</p>{E('curriculum')}
        <div className="mt-4 space-y-5">{mods.map((m, mi) => <fieldset key={m.id} className="rounded-2xl border border-[var(--line)] p-4"><legend className="px-2 text-sm font-bold">Module {mi + 1}</legend>
          <div className="flex gap-2"><div className="flex-1"><label htmlFor={`m-${m.id}`} className="sr-only">Module {mi + 1} title</label><input id={`m-${m.id}`} className="field" placeholder="Module title" value={m.title} onChange={(e) => upM(mi, { title: e.target.value })} /></div><button type="button" className="btn btn-g w-11 !px-0" aria-label={`Remove module ${mi + 1}`} disabled={mods.length === 1} onClick={() => setMods(mods.filter((_, i) => i !== mi))}><Trash2 size={16} /></button></div>
          <ul className="mt-3 space-y-3">{m.lessons.map((l, li) => <li key={l.id} className="rounded-xl bg-[var(--bg2)] p-3"><div className="flex gap-2"><div className="flex-1"><label htmlFor={`l-${l.id}`} className="sr-only">Lesson title</label><input id={`l-${l.id}`} className="field" placeholder={`Lesson ${li + 1} title`} value={l.title} onChange={(e) => upL(mi, li, { title: e.target.value })} /></div>
            <div className="w-24"><label htmlFor={`lm-${l.id}`} className="sr-only">Minutes</label><input id={`lm-${l.id}`} type="number" className="field" title="Minutes" value={l.minutes} onChange={(e) => upL(mi, li, { minutes: Number(e.target.value) })} /></div>
            <button type="button" className="btn btn-g w-11 !px-0" aria-label={`Remove lesson ${li + 1}`} disabled={m.lessons.length === 1} onClick={() => upM(mi, { lessons: m.lessons.filter((_, i) => i !== li) })}><Trash2 size={16} /></button></div>
            <label htmlFor={`ls-${l.id}`} className="sr-only">Lesson summary</label><input id={`ls-${l.id}`} className="field mt-2" placeholder="Short summary" value={l.summary} onChange={(e) => upL(mi, li, { summary: e.target.value })} />
            <label htmlFor={`lp-${l.id}`} className="sr-only">Key ideas, one per line</label><textarea id={`lp-${l.id}`} rows={2} className="field mt-2" placeholder="Key ideas (one per line)" value={l.points} onChange={(e) => upL(mi, li, { points: e.target.value })} /></li>)}</ul>
          <button type="button" className="btn btn-g mt-3 !min-h-10" onClick={() => upM(mi, { lessons: [...m.lessons, blankLesson()] })}><Plus size={16} aria-hidden />Add lesson</button></fieldset>)}</div>
        <button type="button" className="btn btn-g mt-4" onClick={() => setMods([...mods, { id: uid(), title: '', lessons: [blankLesson()] }])}><Plus size={16} aria-hidden />Add module</button></section>
      <div className="sticky bottom-20 z-10 flex flex-wrap gap-3 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 shadow-lg lg:bottom-4"><button type="button" className="btn btn-p" onClick={() => save('published')}>{ex?.status === 'published' ? 'Save changes' : 'Save and publish'}</button><button type="button" className="btn btn-g" onClick={() => save('draft')}>Save as draft</button><Link to={`${base}/courses`} className="btn btn-g">Cancel</Link></div>
    </form></div>)
}
