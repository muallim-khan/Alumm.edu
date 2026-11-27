import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, Lock, Printer } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useVersion } from '../../lib/storage'
import { courses } from '../../services/courseService'
import { isEnrolled, progress } from '../../services/progressService'
import { certificates } from '../../services/achievementService'
import Modal from '../../components/ui/Modal'
import { Bar, Empty, PageHead } from '../../components/ui/bits'
type Cert = ReturnType<typeof certificates>[number]
export default function Certificates() {
  const { user } = useAuth(); useVersion(); const uid = user!.id, certs = certificates(uid), [view, setView] = useState<Cert | null>(null)
  const pending = courses.filter((c) => isEnrolled(uid, c.id) && progress(uid, c).pct < 100)
  return (<div><PageHead title="Certificates" sub="Demonstration certificates for courses you completed." />
    {certs.length ? <ul className="grid gap-4 md:grid-cols-2">{certs.map((x) => <li key={x.ref} className="card p-5"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--brand)] text-[var(--on-brand)]"><Award aria-hidden /></span><h2 className="mt-3 text-lg font-bold">{x.course.title}</h2><p className="mut text-sm">Completed {new Date(x.completedAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })} · {x.ref}</p><button className="btn btn-p mt-4" onClick={() => setView(x)}>View certificate</button></li>)}</ul>
      : <Empty icon={Award} title="No certificates yet" text="Complete every lesson in a course to unlock its certificate." to="/dashboard/learning" cta="Go to my courses" />}
    {pending.length > 0 && <section className="mt-8" aria-labelledby="pend"><h2 id="pend" className="text-xl font-bold">In progress</h2><ul className="mt-3 grid gap-3 md:grid-cols-2">{pending.map((c) => { const p = progress(uid, c); return <li key={c.id} className="card p-4 !shadow-none"><p className="flex items-center gap-2 font-semibold"><Lock size={16} className="mut" aria-hidden />{c.title}</p><div className="mt-2"><Bar pct={p.pct} label={`${c.title} progress`} /></div><p className="mut mt-1 text-sm">{p.pct}% complete. <Link to={`/learn/${c.id}`} className="font-semibold underline">Keep learning</Link></p></li> })}</ul></section>}
    {view && <Modal title="Certificate" hideTitle wide onClose={() => setView(null)}>
      <div className="cert-print mt-6 aspect-[1.414/1] w-full overflow-hidden rounded-lg p-3 shadow-lg" style={{ background: '#fff', color: '#172033', border: '1px solid #E2E8F0' }}>
        <div className="flex h-full flex-col items-center justify-between p-4 text-center sm:p-8" style={{ border: '4px double #123B66' }}>
          <div><p className="flex items-center justify-center gap-2 text-lg font-bold" style={{ color: '#123B66' }}><span className="grid h-8 w-8 place-items-center rounded-lg text-white" style={{ background: '#123B66' }}><Award size={18} /></span>Alumm</p><p className="mt-2 text-xs font-semibold uppercase tracking-[0.3em] sm:text-sm" style={{ color: '#64748B' }}>Certificate of Completion</p></div>
          <div><p className="text-xs sm:text-sm" style={{ color: '#64748B' }}>This demonstration certificate is awarded to</p><p className="mt-1 text-2xl font-extrabold sm:text-5xl" style={{ color: '#123B66' }}>{user!.name}</p><p className="mt-2 text-xs sm:text-sm" style={{ color: '#64748B' }}>for completing</p><p className="mt-1 text-lg font-bold sm:text-3xl">{view.course.title}</p></div>
          <div className="w-full"><div className="flex flex-wrap items-end justify-around gap-2 text-xs sm:text-sm"><div><p className="font-semibold">{view.course.instructor}</p><p style={{ color: '#64748B' }}>Instructor</p></div><div><p className="font-semibold">{new Date(view.completedAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}</p><p style={{ color: '#64748B' }}>Date of completion</p></div><div><p className="font-semibold">{view.ref}</p><p style={{ color: '#64748B' }}>Certificate reference</p></div></div>
            <p className="mt-3 text-[10px] sm:text-xs" style={{ color: '#64748B' }}>Issued within the Alumm competition prototype. Not an accredited professional qualification.</p></div></div></div>
      <div className="mt-6 flex gap-3"><button className="btn btn-p" onClick={() => window.print()}><Printer size={18} aria-hidden />Print or save as PDF</button><button className="btn btn-g" onClick={() => setView(null)}>Close</button></div></Modal>}
  </div>)
}
