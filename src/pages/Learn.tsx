import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown, CloudDownload, Lock, PlayCircle, Trophy } from 'lucide-react'
import { Themed, QuickPrefs, useOnline } from '../lib/designSystem'
import { useAuth } from '../context/AuthContext'
import { useVersion } from '../lib/storage'
import { useToast } from '../components/ui/Toast'
import Modal from '../components/ui/Modal'
import { Bar } from '../components/ui/bits'
import { allLessons, getCourse, moduleOf } from '../services/courseService'
import { complete, isDone, isEnrolled, isOffline, isUnlocked, progress, removeOffline, saveOffline } from '../services/progressService'
import type { Course } from '../types'
import LessonTools from '../a11y/LessonTools'
export default function Learn() {
  const { courseId, lessonId } = useParams(); const { user } = useAuth(); const toast = useToast(); useVersion(); const online = useOnline()
  const [finished, setFinished] = useState(false)
  const c = getCourse(courseId), uid = user!.id
  const ls = c ? allLessons(c) : [], idx = ls.findIndex((l) => l.id === lessonId), l = ls[idx]
  useEffect(() => { if (c && l) { document.title = `${l.title} | ${c.title}`; window.scrollTo(0, 0) } }, [c, l])
  if (!c) return <Navigate to="/courses" replace />
  const enrolled = isEnrolled(uid, c.id), pr = progress(uid, c)
  if (!lessonId) return <Navigate to={`/learn/${c.id}/${(enrolled ? pr.next ?? ls[0] : ls[0]).id}`} replace />
  if (idx < 0) return <Navigate to={`/learn/${c.id}`} replace />
  const open = !!l.preview || isUnlocked(uid, c, idx)
  if (enrolled && !open && pr.next) return <Navigate to={`/learn/${c.id}/${pr.next.id}`} replace />
  const done = isDone(uid, c.id, l.id), mod = moduleOf(c, l.id)!, off = isOffline(uid, l.id)
  const prev = ls[idx - 1], nxt = ls[idx + 1], nxtOpen = !!nxt && isUnlocked(uid, c, idx + 1)
  const finish = () => {
    const r = complete(uid, c, l.id)
    if (!r.ok) return toast('Enrol in this course to track your progress.', 'info')
    if (r.already) return
    if (r.courseDone) setFinished(true); else if (r.moduleDone) toast(`Module complete: ${r.moduleDone}. Well done!`); else toast('Lesson completed. Your progress is saved.')
  }
  const offline = () => { if (off) { removeOffline(uid, l.id); toast('Removed from your offline library.', 'info') } else { saveOffline(uid, c, l); toast('Saved for offline reading on this device.') } }
  return (<Themed>
    <header className="sticky top-0 z-30 border-b border-[var(--line)]" style={{ background: 'var(--nav)', backdropFilter: 'blur(12px)' }}>
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
        <Link to={enrolled ? '/dashboard/learning' : `/courses/${c.id}`} className="btn btn-g !min-h-10 !px-3"><ArrowLeft size={18} aria-hidden /><span className="hidden sm:inline">{enrolled ? 'Dashboard' : 'Course page'}</span><span className="sr-only sm:hidden">Back</span></Link>
        <div className="order-last min-w-0 basis-full sm:order-none sm:basis-auto sm:flex-1"><p className="truncate font-bold">{c.title}</p><div className="mt-1 flex items-center gap-3"><div className="max-w-xs flex-1"><Bar pct={pr.pct} label="Course progress" /></div><span className="mut text-sm">{pr.done}/{pr.total} lessons · {pr.pct}%</span></div></div>
        <div className="ml-auto sm:ml-0"><QuickPrefs /></div></div></header>
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[20rem_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start"><details className="card group !shadow-none lg:hidden"><summary className="flex min-h-12 cursor-pointer items-center justify-between p-4 font-bold">Course contents<ChevronDown size={18} className="transition-transform group-open:rotate-180" aria-hidden /></summary><Contents c={c} cur={l.id} uid={uid} /></details>
        <div className="card hidden !shadow-none lg:block"><p className="p-4 font-bold">Course contents</p><Contents c={c} cur={l.id} uid={uid} /></div></aside>
      <main id="main" className="min-w-0"><article className="card up p-6 sm:p-8">
        <p className="eyebrow">Module {c.curriculum.indexOf(mod) + 1} · {mod.title}</p><h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{l.title}</h1>
        <p className="mut mt-2 flex flex-wrap items-center gap-3 text-sm"><span>{l.minutes} min read</span>{done && <span className="tag text-[var(--brand)]"><CheckCircle2 size={14} aria-hidden />Completed</span>}{off && <span className="tag"><CloudDownload size={14} aria-hidden />Available offline</span>}{!enrolled && <span className="tag">Preview</span>}{!online && <span className="tag">You are offline</span>}</p>
        <LessonTools lesson={l} moduleTitle={mod.title} actions={{ complete: finish, next: nxt && nxtOpen ? `/learn/${c.id}/${nxt.id}` : undefined, prev: prev ? `/learn/${c.id}/${prev.id}` : undefined }} />
        {!enrolled && !l.preview ? <div className="mt-8 rounded-2xl border border-dashed border-[var(--fb)] p-8 text-center"><Lock className="mx-auto text-[var(--brand)]" aria-hidden /><h2 className="mt-3 text-xl font-bold">Enrol to unlock this lesson</h2><p className="mut mt-1">The first lesson is open to preview. Enrol to study the rest and track your progress.</p><Link to={`/courses/${c.id}?enrol=1`} className="btn btn-p mt-5">Enrol in this course</Link></div> : <>
          <section className="mt-6" aria-labelledby="l-in"><h2 id="l-in" className="text-lg font-bold">In this lesson</h2><p className="mt-2 text-lg leading-relaxed">{l.summary}</p></section>
          <section className="mt-6" aria-labelledby="l-key"><h2 id="l-key" className="text-lg font-bold">Key ideas</h2><ul className="mt-3 space-y-2">{l.points.map((p) => <li key={p} className="flex gap-3 rounded-xl bg-[var(--bg2)] p-3"><Check size={18} className="mt-0.5 shrink-0 text-[var(--brand)]" aria-hidden />{p}</li>)}</ul></section>
          <section className="mt-6" aria-labelledby="l-pr"><h2 id="l-pr" className="text-lg font-bold">Practice</h2><p className="mut mt-2">Take five minutes to write how “{l.title}” applies to something you do each week. Then note one question you still have, and bring it to the study guide or your instructor.</p></section></>}
        {enrolled && <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-6">
          {prev ? <Link to={`/learn/${c.id}/${prev.id}`} className="btn btn-g"><ArrowLeft size={18} aria-hidden />Previous</Link> : <span />}
          <button className="btn btn-p" onClick={finish} disabled={done} style={done ? { opacity: 0.7 } : undefined}>{done ? <><CheckCircle2 size={18} aria-hidden />Completed</> : <>Mark as Completed</>}</button>
          <button className="btn btn-g" onClick={offline} aria-pressed={off}><CloudDownload size={18} aria-hidden />{off ? 'Saved offline' : 'Save for offline'}</button>
          <span className="flex-1" />
          {nxt ? (nxtOpen ? <Link to={`/learn/${c.id}/${nxt.id}`} className="btn btn-p">Next lesson<ArrowRight size={18} aria-hidden /></Link> : <span className="mut text-sm">Complete this lesson to unlock the next.</span>) : <Link to="/dashboard/certificates" className="btn btn-g">Certificates</Link>}</div>}
        {!enrolled && l.preview && <div className="mt-8 border-t border-[var(--line)] pt-6"><Link to={`/courses/${c.id}?enrol=1`} className="btn btn-p">Enrol to continue<ArrowRight size={18} aria-hidden /></Link></div>}
      </article><p className="mut mt-3 text-xs">Lessons are short reading material. Saved lessons stay on this device and open without a connection.</p></main></div>
    {finished && <Modal title="Course complete" hideTitle onClose={() => setFinished(false)}><div className="py-4 text-center"><span className="pop mx-auto grid h-16 w-16 place-items-center rounded-full bg-[var(--brand)] text-[var(--on-brand)]"><Trophy size={30} aria-hidden /></span><h2 className="mt-4 text-2xl font-bold">You finished {c.title}!</h2><p className="mut mt-2">Your certificate is ready.</p><div className="mt-6 flex flex-wrap justify-center gap-3"><Link to="/dashboard/certificates" className="btn btn-p">View certificate</Link><Link to="/dashboard" className="btn btn-g">Back to dashboard</Link></div></div></Modal>}
  </Themed>)
}
function Contents({ c, cur, uid }: { c: Course; cur: string; uid: string }) {
  const ls = allLessons(c)
  return (<div className="max-h-[60vh] space-y-4 overflow-y-auto border-t border-[var(--line)] p-3">{c.curriculum.map((m, mi) => <div key={m.id}><p className="mut px-2 text-xs font-bold uppercase tracking-wider">Module {mi + 1}: {m.title}</p>
    <ul className="mt-1">{m.lessons.map((x) => { const i = ls.findIndex((y) => y.id === x.id), ok = !!x.preview || isUnlocked(uid, c, i), d = isDone(uid, c.id, x.id), I = d ? CheckCircle2 : ok ? PlayCircle : Lock
      const inner = <><I size={17} className={d || x.id === cur ? 'shrink-0 text-[var(--brand)]' : 'mut shrink-0'} aria-hidden /><span className="flex-1 text-sm">{x.title}</span></>
      return <li key={x.id}>{ok ? <Link to={`/learn/${c.id}/${x.id}`} aria-current={x.id === cur ? 'page' : undefined} className={`flex min-h-11 items-center gap-2 rounded-lg px-2 py-1.5 ${x.id === cur ? 'bg-[var(--bg2)] font-semibold' : 'hover:bg-[var(--bg2)]'}`}>{inner}</Link> : <div className="flex min-h-11 items-center gap-2 px-2 py-1.5 opacity-60" aria-disabled>{inner}</div>}</li> })}</ul></div>)}</div>)
}
