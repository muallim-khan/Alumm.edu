import { useState } from 'react'
import { CalendarClock, ChevronLeft, ChevronRight, Pencil, Plus, Trash2, Wand2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useVersion, dayKey } from '../../lib/storage'
import { useToast } from '../../components/ui/Toast'
import Modal from '../../components/ui/Modal'
import { Ring, PageHead } from '../../components/ui/bits'
import { courses } from '../../services/courseService'
import { isEnrolled } from '../../services/progressService'
import { DAYS, getPlan, minutesThisWeek, parseKey, savePlan, sessionMinutes, suggestWeek, uid as newId, weekDates, type Session } from '../../services/plannerService'
function SessionForm({ init, onSave, onClose, uid }: { init: Partial<Session>; onSave: (s: Session) => void; onClose: () => void; uid: string }) {
  const [s, setS] = useState({ title: init.title ?? '', date: init.date ?? dayKey(new Date()), minutes: init.minutes ?? 30, courseId: init.courseId ?? '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const mine = courses.filter((c) => isEnrolled(uid, c.id))
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); const er: Record<string, string> = {}
    if (s.title.trim().length < 2) er.title = 'Give the session a short title.'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date)) er.date = 'Choose a date.'
    if (!(s.minutes >= 10 && s.minutes <= 240)) er.minutes = 'Enter between 10 and 240 minutes.'
    setErr(er); if (Object.keys(er).length) return
    onSave({ id: init.id ?? newId(), done: init.done ?? false, title: s.title.trim(), date: s.date, minutes: Number(s.minutes), courseId: s.courseId || undefined })
  }
  const e = (k: string) => err[k] && <p role="alert" className="err mt-1 text-sm">{err[k]}</p>
  return (<form onSubmit={submit} noValidate className="mt-5 space-y-4">
    <div><label htmlFor="ps-t" className="mb-1.5 block font-medium">Session title</label><input id="ps-t" className="field" value={s.title} aria-invalid={!!err.title} onChange={(x) => setS({ ...s, title: x.target.value })} />{e('title')}</div>
    <div className="grid grid-cols-2 gap-3"><div><label htmlFor="ps-d" className="mb-1.5 block font-medium">Date</label><input id="ps-d" type="date" className="field" value={s.date} aria-invalid={!!err.date} onChange={(x) => setS({ ...s, date: x.target.value })} />{e('date')}</div>
      <div><label htmlFor="ps-m" className="mb-1.5 block font-medium">Minutes</label><input id="ps-m" type="number" className="field" value={s.minutes} aria-invalid={!!err.minutes} onChange={(x) => setS({ ...s, minutes: Number(x.target.value) })} />{e('minutes')}</div></div>
    <div><label htmlFor="ps-c" className="mb-1.5 block font-medium">Course <span className="mut font-normal">(optional)</span></label><select id="ps-c" className="field" value={s.courseId} onChange={(x) => setS({ ...s, courseId: x.target.value })}><option value="">Not linked to a course</option>{mine.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
    <div className="flex gap-3"><button className="btn btn-p">Save session</button><button type="button" className="btn btn-g" onClick={onClose}>Cancel</button></div></form>)
}
export default function Planner() {
  const { user } = useAuth(); useVersion(); const toast = useToast(); const uid = user!.id
  const plan = getPlan(uid), [off, setOff] = useState(0), week = weekDates(off), [form, setForm] = useState<Partial<Session> | null>(null)
  const goalMin = plan.goalHours * 60, mins = minutesThisWeek(uid), inWeek = plan.sessions.filter((s) => week.includes(s.date)), doneN = inWeek.filter((s) => s.done).length, today = dayKey(new Date())
  const update = (p: Partial<typeof plan>) => savePlan(uid, { ...plan, ...p })
  const toggleDay = (d: number) => update({ days: plan.days.includes(d) ? plan.days.filter((x) => x !== d) : [...plan.days, d].sort() })
  const save = (s: Session) => { const ex = plan.sessions.some((x) => x.id === s.id); update({ sessions: ex ? plan.sessions.map((x) => (x.id === s.id ? s : x)) : [...plan.sessions, s] }); setForm(null); toast(ex ? 'Session updated.' : 'Session added to your plan.') }
  const suggest = () => { const n = suggestWeek(uid).length; toast(n ? `Added ${n} suggested ${n === 1 ? 'session' : 'sessions'} for this week.` : 'Nothing to add: your preferred days are already planned or have passed.', n ? 'ok' : 'info') }
  return (<div><PageHead title="My Study Planner" sub="Set a weekly goal, pick your study days and schedule sessions."><button className="btn btn-p" onClick={() => setForm({})}><Plus size={18} aria-hidden />Add session</button></PageHead>
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <section aria-labelledby="goal" className="card p-6"><h2 id="goal" className="text-xl font-bold">Weekly goal</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2"><div><label htmlFor="g-h" className="mb-1.5 block font-medium">Hours per week</label><input id="g-h" type="number" min={1} max={40} className="field" value={plan.goalHours} onChange={(e) => update({ goalHours: Math.min(40, Math.max(1, Number(e.target.value) || 1)) })} /><p className="mut mt-1 text-sm">About {sessionMinutes(plan)} minutes per study day.</p></div>
          <fieldset><legend className="mb-1.5 font-medium">Preferred study days</legend><div className="flex flex-wrap gap-2">{DAYS.map((d, i) => <button key={d} type="button" className="chip !px-3" aria-pressed={plan.days.includes(i)} onClick={() => toggleDay(i)}>{d}</button>)}</div></fieldset></div>
        <button className="btn btn-g mt-5" onClick={suggest}><Wand2 size={18} aria-hidden />Suggest my week</button></section>
      <section aria-labelledby="prog" className="card flex items-center gap-5 p-6"><Ring pct={goalMin ? Math.round((mins / goalMin) * 100) : 0} label="Weekly goal progress" size={96} /><div><h2 id="prog" className="font-bold">This week</h2><p className="mut text-sm">{mins} of {goalMin} min of lessons completed</p><p className="mut text-sm">{doneN} of {inWeek.length} planned sessions done</p></div></section></div>
    <div className="mb-3 mt-8 flex items-center justify-between"><h2 className="text-xl font-bold">{off === 0 ? 'This week' : `Week of ${parseKey(week[0]).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}`}</h2><div className="flex gap-2"><button className="btn btn-g !min-h-10 w-10 !px-0" aria-label="Previous week" onClick={() => setOff(off - 1)}><ChevronLeft size={18} /></button><button className="btn btn-g !min-h-10" onClick={() => setOff(0)}>Today</button><button className="btn btn-g !min-h-10 w-10 !px-0" aria-label="Next week" onClick={() => setOff(off + 1)}><ChevronRight size={18} /></button></div></div>
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">{week.map((k) => { const d = parseKey(k), list = plan.sessions.filter((s) => s.date === k); return (
      <li key={k} className={`card flex min-h-32 flex-col p-3 !shadow-none ${k === today ? 'border-[var(--brand)]' : ''}`}><p className="flex items-center justify-between text-sm font-bold"><span>{DAYS[d.getDay()]} {d.getDate()}</span>{k === today && <span className="tag">Today</span>}</p>
        <ul className="mt-2 flex-1 space-y-2">{list.map((s) => <li key={s.id} className="rounded-lg bg-[var(--bg2)] p-2 text-sm"><label className="flex items-start gap-2"><input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--brand)]" checked={s.done} onChange={() => update({ sessions: plan.sessions.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)) })} /><span className={s.done ? 'line-through opacity-70' : ''}>{s.title}<span className="mut block text-xs">{s.minutes} min</span></span></label>
          <div className="mt-1 flex justify-end gap-1"><button className="btn btn-g !min-h-8 w-8 !px-0" aria-label={`Edit ${s.title}`} onClick={() => setForm(s)}><Pencil size={14} /></button><button className="btn btn-g !min-h-8 w-8 !px-0" aria-label={`Delete ${s.title}`} onClick={() => { update({ sessions: plan.sessions.filter((x) => x.id !== s.id) }); toast('Session deleted.', 'info') }}><Trash2 size={14} /></button></div></li>)}</ul>
        <button className="mut mt-2 flex min-h-9 items-center gap-1 text-sm font-medium hover:text-[var(--text)]" onClick={() => setForm({ date: k, minutes: sessionMinutes(plan) })}><Plus size={14} aria-hidden />Add</button></li>) })}</ul>
    {inWeek.length === 0 && <p className="mut mt-4 flex items-center gap-2 text-sm"><CalendarClock size={16} aria-hidden />No sessions this week. Use “Suggest my week” or add one yourself.</p>}
    {form && <Modal title={form.id ? 'Edit session' : 'Add a study session'} onClose={() => setForm(null)}><SessionForm init={form} onSave={save} onClose={() => setForm(null)} uid={uid} /></Modal>}</div>)
}
