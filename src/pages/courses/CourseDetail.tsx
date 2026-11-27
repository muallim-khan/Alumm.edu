import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, Bookmark, Check, ChevronDown, Clock, Gauge, Layers, Lock, PlayCircle, TriangleAlert } from 'lucide-react'
import { GENERIC_FAQS, allLessons, getCourse, naira } from '../../services/courseService'
import { enrol, isEnrolled, isSaved, isUnlocked, progress, toggleSaved } from '../../services/progressService'
import { useAuth } from '../../context/AuthContext'
import { useVersion } from '../../lib/storage'
import { useToast } from '../../components/ui/Toast'
import Modal from '../../components/ui/Modal'
import CourseCover from '../../components/ui/CourseCover'
import { Avatar, Bar } from '../../components/ui/bits'
import NotFound from '../NotFound'
export default function CourseDetail() {
  const { courseId } = useParams(); const c = getCourse(courseId); const { user } = useAuth(); const nav = useNavigate(); const toast = useToast(); useVersion()
  const [sp, setSp] = useSearchParams(); const [modal, setModal] = useState<'confirm' | 'success' | null>(null)
  const stu = user?.role === 'student' ? user : null
  useEffect(() => { if (c) document.title = `${c.title} | Alumm` }, [c])
  useEffect(() => { if (sp.get('enrol') === '1') { if (c && !user) { nav('/signin', { state: { from: `/courses/${c.id}?enrol=1` } }); return } if (c && stu && !isEnrolled(stu.id, c.id)) setModal('confirm'); setSp({}, { replace: true }) } }, [])
  if (!c) return <NotFound />
  const enrolled = !!stu && isEnrolled(stu.id, c.id), pr = enrolled ? progress(stu!.id, c) : null, saved = !!stu && isSaved(stu.id, c.id), lessons = allLessons(c), paid = c.price > 0
  const start = () => {
    if (!user) { toast('Sign in as a student to enrol.', 'info'); return nav('/signin', { state: { from: `/courses/${c.id}?enrol=1` } }) }
    if (!stu) return toast('Enrolment is for student accounts.', 'info')
    setModal('confirm')
  }
  const confirm = () => { if (stu && enrol(stu.id, c.id)) { setModal('success'); toast(`You are enrolled in ${c.title}.`) } else { setModal(null); toast('You are already enrolled in this course.', 'info') } }
  const save = () => { if (!stu) return toast('Sign in as a student to save courses.', 'info'); toggleSaved(stu.id, c.id); toast(saved ? 'Removed from saved courses.' : 'Saved for later.') }
  const cta = enrolled ? <Link to={`/learn/${c.id}`} className="btn btn-p w-full">{pr && pr.pct === 100 ? 'Review course' : 'Continue Learning'}<ArrowRight size={18} aria-hidden /></Link>
    : <button className="btn btn-p w-full" onClick={start}>{!user ? 'Sign in to enrol' : paid ? 'Enrol (demo checkout)' : 'Enrol Now'}<ArrowRight size={18} aria-hidden /></button>
  const chip = (I: typeof Clock, t: string) => <li className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg2)] px-3 py-2 text-sm font-medium"><I size={16} className="text-[var(--brand)]" aria-hidden />{t}</li>
  const sec = 'mt-10'
  return (<div className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:pb-12">
    <nav aria-label="Breadcrumb" className="mut text-sm"><Link to="/courses" className="hover:underline">Courses</Link> / <span aria-current="page" className="text-[var(--text)]">{c.title}</span></nav>
    <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div>
        <div className="card overflow-hidden"><CourseCover category={c.category} big />
          <div className="p-6 sm:p-8"><div className="flex flex-wrap gap-2"><span className="tag">{c.category}</span><span className="tag">{c.level}</span>{enrolled && <span className="tag text-[var(--brand)]">Enrolled</span>}</div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{c.title}</h1><p className="mut mt-2 text-lg">{c.summary}</p>
            <p className="mt-4 flex items-center gap-3"><Avatar name={c.instructor} size={36} /><span><span className="block font-semibold">{c.instructor}</span><span className="mut text-sm">{c.instructorRole}</span></span></p>
            <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">{chip(Clock, `${c.weeks} weeks`)}{chip(Layers, `${c.modules} modules`)}{chip(Gauge, `${c.lessons} lessons`)}{chip(Check, naira(c.price))}</ul></div></div>
        <section className={sec} aria-labelledby="ov"><h2 id="ov" className="text-2xl font-bold">Overview</h2><p className="mut mt-2">{c.overview}</p></section>
        <section className={sec} aria-labelledby="lo"><h2 id="lo" className="text-2xl font-bold">What you will learn</h2><ul className="mt-3 grid gap-3 sm:grid-cols-2">{c.learningOutcomes.map((o) => <li key={o} className="card flex gap-3 p-4 !shadow-none"><Check size={18} className="mt-0.5 shrink-0 text-[var(--brand)]" aria-hidden />{o}</li>)}</ul></section>
        <section className={`${sec} grid gap-6 sm:grid-cols-2`}><div><h2 className="text-xl font-bold">Prerequisites</h2><ul className="mut mt-2 list-inside list-disc space-y-1">{c.prerequisites.map((p) => <li key={p}>{p}</li>)}</ul></div><div><h2 className="text-xl font-bold">Who should take this course</h2><ul className="mut mt-2 list-inside list-disc space-y-1">{c.audience.map((p) => <li key={p}>{p}</li>)}</ul></div></section>
        <section className={sec} aria-labelledby="cu"><h2 id="cu" className="text-2xl font-bold">Curriculum</h2><p className="mut mt-1">Lessons unlock in order once you enrol. The first lesson is open to preview.</p>
          <div className="mt-4 space-y-3">{c.curriculum.map((m, mi) => <details key={m.id} open={mi === 0} className="card group !shadow-none"><summary className="flex min-h-14 items-center justify-between gap-3 p-4 font-semibold"><span>Module {mi + 1}: {m.title}</span><span className="mut flex items-center gap-2 text-sm font-normal">{m.lessons.length} lessons<ChevronDown size={18} className="transition-transform group-open:rotate-180" aria-hidden /></span></summary>
            <ul className="divide-y divide-[var(--line)] border-t border-[var(--line)]">{m.lessons.map((l) => { const idx = lessons.findIndex((x) => x.id === l.id), open = !!l.preview || (!!stu && isUnlocked(stu.id, c, idx)), I = open ? PlayCircle : Lock
              const body = <><I size={18} className={open ? 'text-[var(--brand)]' : 'mut'} aria-hidden /><span className="flex-1"><span className="block font-medium">{l.title}</span><span className="mut block text-sm">{l.summary}</span></span><span className="mut shrink-0 text-sm">{l.preview && !enrolled ? 'Preview · ' : ''}{l.minutes} min</span></>
              return <li key={l.id}>{open ? <Link to={`/learn/${c.id}/${l.id}`} className="flex items-start gap-3 p-4 hover:bg-[var(--bg2)]">{body}</Link> : <div className="flex items-start gap-3 p-4">{body}</div>}</li> })}</ul></details>)}</div></section>
        <section className={sec} aria-labelledby="in"><h2 id="in" className="text-2xl font-bold">Your instructor</h2><div className="card mt-3 flex items-center gap-4 p-5 !shadow-none"><Avatar name={c.instructor} size={56} /><div><p className="font-bold">{c.instructor}</p><p className="mut">{c.instructorRole}. Teaches {c.title} on Alumm (demonstration profile).</p></div></div></section>
        <section className={sec} aria-labelledby="fq"><h2 id="fq" className="text-2xl font-bold">Frequently asked questions</h2><div className="card mt-3 divide-y divide-[var(--line)] !shadow-none">{[...c.faqs, ...GENERIC_FAQS].map(([q, a]) => <details key={q} className="group p-4"><summary className="flex justify-between gap-3 font-semibold">{q}<ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180" aria-hidden /></summary><p className="mut mt-2">{a}</p></details>)}</div></section>
      </div>
      <aside className="hidden lg:block"><div className="card sticky top-24 p-6"><p className="text-3xl font-extrabold">{naira(c.price)}</p><p className="mut text-sm">{paid ? 'Demonstration price. No payment is collected.' : 'No fee'}</p>
        {pr && <div className="mt-4"><div className="mb-1 flex justify-between text-sm"><span>{pr.done} of {pr.total} lessons</span><span>{pr.pct}%</span></div><Bar pct={pr.pct} label="Course progress" /></div>}
        <div className="mt-5 space-y-3">{cta}<button className="btn btn-g w-full" aria-pressed={saved} onClick={save}><Bookmark size={18} className={saved ? 'fill-[var(--brand)]' : ''} aria-hidden />{saved ? 'Saved' : 'Save for later'}</button></div>
        <ul className="mut mt-5 space-y-2 text-sm"><li>{c.lessons} text lessons in {c.modules} modules</li><li>About {c.hoursPerWeek} hours a week for {c.weeks} weeks</li><li>Demonstration certificate on completion</li></ul></div></aside>
    </div>
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-[var(--line)] bg-[var(--card)] p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden"><p className="text-xl font-extrabold">{naira(c.price)}</p><div className="flex-1">{cta}</div></div>
    {modal === 'confirm' && <Modal title={paid ? 'Demo checkout' : 'Confirm enrolment'} onClose={() => setModal(null)}>
      <p className="mut mt-3">You are about to enrol in <strong className="text-[var(--text)]">{c.title}</strong>.</p>
      {paid ? <p role="note" className="mt-4 flex gap-3 rounded-xl border border-[var(--fb)] bg-[var(--bg2)] p-4 text-sm"><TriangleAlert size={20} className="mt-0.5 shrink-0 text-[var(--brand)]" aria-hidden /><span><strong>This is a competition prototype.</strong> The fee of {naira(c.price)} is shown for demonstration. No payment is collected and no card details are requested.</span></p> : <p className="mut mt-2">This course is free. You can start learning straight away.</p>}
      <div className="mt-6 flex flex-wrap gap-3"><button className="btn btn-p" onClick={confirm}>{paid ? 'Confirm demo enrolment' : 'Enrol Now'}</button><button className="btn btn-g" onClick={() => setModal(null)}>Cancel</button></div></Modal>}
    {modal === 'success' && <Modal title="You are enrolled" hideTitle onClose={() => setModal(null)}>
      <div className="py-4 text-center"><span className="pop mx-auto grid h-16 w-16 place-items-center rounded-full bg-[var(--brand)] text-[var(--on-brand)]"><Check size={32} aria-hidden /></span><h2 className="mt-4 text-2xl font-bold">You are enrolled!</h2><p className="mut mt-2">{c.title} is now in your dashboard.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3"><Link to={`/learn/${c.id}`} className="btn btn-p">Start learning</Link><Link to="/dashboard" className="btn btn-g">Open dashboard</Link></div></div></Modal>}
  </div>)
}
