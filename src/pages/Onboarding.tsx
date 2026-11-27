import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Award, Briefcase, BrainCircuit, Check, Clock, Code2, Cpu, Gift, GraduationCap, Hammer, Heart, Infinity as Inf, Layers, Megaphone, Rocket, ShieldCheck, Sparkles, Sprout, Wallet, type LucideIcon } from 'lucide-react'
import { Themed, QuickPrefs } from '../lib/designSystem'
import { useAuth } from '../context/AuthContext'
import { firstName } from '../components/ui/bits'
import { useToast } from '../components/ui/Toast'
import { courses } from '../services/courseService'
import { BUDGETS, GOALS, HOURS, INTERESTS, LEVELS, getPrefs, labelOf, savePrefs, skipOnboarding, type Prefs } from '../services/onboardingService'
const ICON: Record<string, LucideIcon> = { career: Briefcase, skill: Sparkles, business: Rocket, academic: GraduationCap, projects: Hammer, personal: Heart, software: Code2, data: BrainCircuit, security: ShieldCheck, engineering: Cpu, digital: Megaphone, Beginner: Sprout, Intermediate: Layers, Advanced: Rocket, h1: Clock, h2: Clock, h3: Clock, h4: Clock, free: Gift, affordable: Wallet, any: Inf }
type A = Omit<Prefs, 'status' | 'updatedAt'>
function Option({ type, name, id, label, sub, checked, onChange }: { type: 'radio' | 'checkbox'; name: string; id: string; label: string; sub?: string; checked: boolean; onChange: () => void }) {
  const I = ICON[id] ?? Check
  return (<div><input type={type} name={name} id={`${name}-${id}`} checked={checked} onChange={onChange} className="peer sr-only" />
    <label htmlFor={`${name}-${id}`} className="card flex min-h-[4.5rem] cursor-pointer items-center gap-3 p-4 !shadow-none hover:border-[var(--brand)] peer-checked:border-[var(--brand)] peer-checked:bg-[var(--bg2)] peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--brand)]">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--bg2)] text-[var(--brand)]"><I size={22} aria-hidden /></span><span className="flex-1"><span className="block font-semibold">{label}</span>{sub && <span className="mut block text-sm">{sub}</span>}</span>
      <span aria-hidden className={`grid h-6 w-6 place-items-center rounded-full border ${checked ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--on-brand)]' : 'border-[var(--fb)]'}`}>{checked && <Check size={14} />}</span></label></div>)
}
export default function Onboarding() {
  const { user } = useAuth(); const nav = useNavigate(); const toast = useToast(); const edit = useSearchParams()[0].get('edit') === '1'
  const old = getPrefs(user!.id), [step, setStep] = useState(edit ? 1 : 0)
  const [a, setA] = useState<A>({ goal: edit ? old.goal : undefined, interests: edit ? old.interests : [], level: edit ? old.level : undefined, hours: edit ? old.hours : undefined, budget: edit ? old.budget : undefined })
  const head = useRef<HTMLHeadingElement>(null)
  useEffect(() => { head.current?.focus() }, [step])
  const interests = INTERESTS.filter(([id]) => courses.some((c) => c.interests.includes(id)))
  const ready = [true, !!a.goal, a.interests.length > 0, !!a.level, !!a.hours, !!a.budget][step] ?? true
  const next = () => { if (step === 5) { savePrefs(user!.id, a); toast('Preferences saved.') } setStep(step + 1) }
  const skip = () => { if (!edit) { skipOnboarding(user!.id); toast('Skipped. You can personalise any time from your dashboard.', 'info') } nav('/dashboard') }
  const toggle = (id: string) => setA({ ...a, interests: a.interests.includes(id) ? a.interests.filter((x) => x !== id) : [...a.interests, id] })
  const titles = ['', 'What is your main learning goal?', 'Which areas interest you most?', 'What is your current experience?', 'How much time can you dedicate to learning?', 'What is your learning budget?']
  return (<Themed>
    <header className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4"><Link to="/dashboard" className="flex items-center gap-2 text-lg font-bold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-[var(--on-brand)]"><GraduationCap size={19} aria-hidden /></span>Alumm</Link><div className="flex items-center gap-2"><QuickPrefs />{step < 6 && <button className="btn btn-g !min-h-10" onClick={skip}>{edit ? 'Cancel' : 'Skip'}</button>}</div></header>
    <main className="relative mx-auto max-w-2xl px-4 pb-16 pt-4"><div aria-hidden className="deco pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full opacity-20 blur-3xl" style={{ background: 'var(--accent)' }} />
      {step > 0 && step < 6 && <div className="mb-6"><p className="mut mb-2 text-sm font-medium" aria-live="polite">Step {step} of 5</p><div className="h-2 overflow-hidden rounded-full bg-[var(--line)]" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={5} aria-label="Onboarding progress"><div className="h-full rounded-full bg-[var(--brand)] transition-all duration-500" style={{ width: `${step * 20}%` }} /></div></div>}
      <div key={step} className="up relative">
        {step === 0 && <div className="py-8 text-center"><span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-[var(--brand)] text-[var(--on-brand)]"><Sparkles size={38} aria-hidden /></span>
          <h1 ref={head} tabIndex={-1} className="mt-6 text-3xl font-bold tracking-tight outline-none sm:text-4xl">Welcome to Alumm, {firstName(user!.name)}</h1><p className="mut mx-auto mt-3 max-w-md text-lg">Answer five quick questions and we will recommend courses that fit your goals, time and budget. You can change your answers any time.</p></div>}
        {step >= 1 && step <= 5 && <fieldset><legend className="sr-only">{titles[step]}</legend><h1 ref={head} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none sm:text-3xl">{titles[step]}</h1>
          <p className="mut mt-2">{step === 2 ? 'Choose all that apply.' : step === 5 ? 'You can change this later in your preferences.' : 'Choose one.'}</p>
          <div className={`mt-6 grid gap-3 ${step === 2 ? 'sm:grid-cols-2' : ''}`}>
            {step === 1 && GOALS.map((g) => <Option key={g[0]} type="radio" name="goal" id={g[0]} label={g[1]} checked={a.goal === g[0]} onChange={() => setA({ ...a, goal: g[0] })} />)}
            {step === 2 && interests.map((g) => <Option key={g[0]} type="checkbox" name="interest" id={g[0]} label={g[1]} checked={a.interests.includes(g[0])} onChange={() => toggle(g[0])} />)}
            {step === 3 && LEVELS.map((g) => <Option key={g[0]} type="radio" name="level" id={g[0]} label={g[1]} sub={g[2]} checked={a.level === g[0]} onChange={() => setA({ ...a, level: g[0] })} />)}
            {step === 4 && HOURS.map((g) => <Option key={g[0]} type="radio" name="hours" id={g[0]} label={g[1]} checked={a.hours === g[0]} onChange={() => setA({ ...a, hours: g[0] })} />)}
            {step === 5 && BUDGETS.map((g) => <Option key={g[0]} type="radio" name="budget" id={g[0]} label={g[1]} sub={g[2]} checked={a.budget === g[0]} onChange={() => setA({ ...a, budget: g[0] })} />)}</div></fieldset>}
        {step === 6 && <div className="py-4 text-center"><span className="pop mx-auto grid h-20 w-20 place-items-center rounded-full bg-[var(--brand)] text-[var(--on-brand)]"><Award size={38} aria-hidden /></span>
          <h1 ref={head} tabIndex={-1} className="mt-6 text-3xl font-bold tracking-tight outline-none sm:text-4xl">Your learning journey starts here.</h1>
          <div className="card mx-auto mt-6 max-w-md p-5 text-left !shadow-none"><p className="mut text-sm">Your goal</p><p className="font-semibold">{labelOf(GOALS, a.goal)}</p>
            <p className="mut mt-3 text-sm">Interests</p><ul className="mt-1 flex flex-wrap gap-2">{a.interests.map((i) => <li key={i} className="tag">{labelOf(INTERESTS, i)}</li>)}</ul>
            <p className="mut mt-3 text-sm">Experience, time and budget</p><p className="font-semibold">{labelOf(LEVELS, a.level)} · {labelOf(HOURS, a.hours)} · {labelOf(BUDGETS, a.budget)}</p></div>
          <button className="btn btn-p mt-8" onClick={() => nav('/dashboard#recommended')}>{edit ? 'See my updated recommendations' : 'Discover My Recommended Courses'}<ArrowRight size={18} aria-hidden /></button></div>}
      </div>
      {step < 6 && <div className="mt-8 flex items-center justify-between gap-3">{step > (edit ? 1 : 0) ? <button className="btn btn-g" onClick={() => setStep(step - 1)}><ArrowLeft size={18} aria-hidden />Back</button> : <span />}
        <button className="btn btn-p" disabled={!ready} style={!ready ? { opacity: 0.5, cursor: 'not-allowed' } : undefined} onClick={next}>{step === 0 ? 'Get started' : step === 5 ? 'Finish' : 'Continue'}<ArrowRight size={18} aria-hidden /></button></div>}
    </main></Themed>)
}
