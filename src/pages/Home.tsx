import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight, ArrowUp, BookOpen, BrainCircuit, Briefcase, Check, ChevronDown, Clock, Code2, Compass, Cpu, Facebook,
  Gauge, GraduationCap, Hammer, Instagram, Laptop, Layers, LifeBuoy, Linkedin, ListChecks, Mail, MapPin, Menu, Moon,
  Phone, Route, Search, Send, ShieldCheck, Sun, Target, Terminal, TriangleAlert, Twitter, Users, X,
} from 'lucide-react'
import { categories as liveCategories, courses, searchCourses } from '../services/courseService'
import { useVersion } from '../lib/storage'
import { usePrefs } from '../context/PrefsContext'
import CourseCard from '../components/courses/CourseCard'
import LearningPathArt from '../components/ui/LearningPathArt'
import { THEME_CSS, useTheme, type Theme } from '../lib/designSystem'
import { useAuth } from '../context/AuthContext'
import { homeFor } from '../services/authService'
import Chatbot from '../components/LazyChatbot'

/* ───────────────────────── Site configuration (verified details only) ─────────────────────────*/
const SITE = {
  name: 'Alumm',
  tagline: 'Practical learning for what comes next',
  description: 'Alumm offers practical, structured courses in software, data, security, business and engineering.',
  contact: { email: '', phone: '', address: '' },
  social: { facebook: 'facebook.com', instagram: 'instagram.com', x: 'x.com', linkedin: 'linkedin.com' } as Record<string, string>,
}
const socialUrl = (v: string) => (/^https?:\/\//.test(v) ? v : /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(v) ? `https://${v}` : '')
const NAV = [['home', 'Home'], ['about', 'About'], ['courses', 'Courses'],  ['faq', 'FAQ'], ['contact', 'Contact'],] as const

/* ───────────────────────── Page content ───────────────────────── */
const HIGHLIGHTS = [
  [Hammer, 'Practical learning', 'Learn by building small, real projects rather than memorising theory.'],
  [Briefcase, 'Industry-relevant skills', 'Course topics focus on skills that are used in everyday work.'],
  [Route, 'Structured learning paths', 'Each course is broken into clear modules so you always know what comes next.'],
  [LifeBuoy, 'Supportive experience', 'Ask questions and get guidance through the enquiry form.'],
] as const
const BENEFITS = [
  [Hammer, 'Hands-on by design', 'Every topic is paired with something you can try, build or explain.'],
  [Layers, 'A clear structure', 'Short modules, defined outcomes and a visible order of progress.'],
  [Target, 'Skills you can name', 'Outcomes are written in plain language so you can describe what you can do.'],
  [Laptop, 'Flexible to your day', 'Courses list their duration and learning mode before you commit to anything.'],
  [LifeBuoy, 'Guidance when stuck', 'Reach out with questions about a course before and while you consider it.'],
] as const
const STEPS = [
  ['Discover a course', 'Browse or search the catalogue and filter by category or level.'],
  ['Understand the requirements', 'Open the details to see outcomes, prerequisites, duration and mode.'],
  ['Enquire or register interest', 'Send an enquiry for the course you like. It is pre-selected for you.'],
  ['Begin learning', 'Start with the first module and follow the structured path.'],
  ['Build practical skills', 'Apply each module through small, practical tasks.'],
] as const
const FAQS = [
  ['Which courses are available?', 'The Courses section lists everything currently offered, with category, level and duration. Use search and filters to narrow the list.'],
  ['Do I need experience to start?', 'Each course lists its prerequisites and level. Beginner courses assume no prior knowledge.'],
  ['How long does a course take?', 'Duration is shown on every course card and in its details. It varies from a few weeks to a few months.'],
  ['What learning modes are offered?', 'The learning mode (for example online or blended) is shown on each course. Open a course to see it.'],
  ['How do I enquire about a course?', 'Open a course and choose “Enquire About This Course”, or use the contact form directly. The course is selected for you.'],
  ['Where can I get more information?', 'Use the enquiry form at the bottom of the page to ask anything about a course, requirements or schedule.'],
] as const

/* ───────────────────────── Hooks and helpers ───────────────────────── */
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' })
function useActive(ids: readonly string[]) {
  const [a, setA] = useState(ids[0])
  useEffect(() => {
    const o = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setA(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    ids.forEach((id) => { const el = document.getElementById(id); if (el) o.observe(el) })
    return () => o.disconnect()
  }, [])
  return a
}

const CSS = THEME_CSS
const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6'

/* ───────────────────────── Navigation ───────────────────────── */
function Navbar({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const active = useActive(NAV.map((n) => n[0]))
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 12)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('keydown', esc)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('keydown', esc) }
  }, [])
  const go = (id: string) => { setOpen(false); scrollToId(id) }
  const dark = theme === 'dark'
  const { user } = useAuth()
  const link = (id: string, label: string, mobile = false) => (
    <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); go(id) }} aria-current={active === id ? 'true' : undefined}
      className={`rounded-lg px-3 font-medium transition-colors ${mobile ? 'flex min-h-12 items-center' : 'py-2'} ${active === id ? 'bg-[var(--bg2)] text-[var(--brand)]' : 'mut hover:text-[var(--text)]'}`}>{label}</a>)
  return (
    <header className="fixed inset-x-0 top-0 z-40 transition-all duration-300" style={{ background: solid || open ? 'var(--nav)' : 'transparent', backdropFilter: solid || open ? 'blur(12px)' : 'none', borderBottom: `1px solid ${solid || open ? 'var(--line)' : 'transparent'}` }}>
      <div className={`${wrap} flex h-16 items-center gap-2`}>
        <a href="#home" onClick={(e) => { e.preventDefault(); go('home') }} className="mr-auto flex items-center gap-2 text-xl font-bold" aria-label={`${SITE.name} home`}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-[var(--on-brand)]"><GraduationCap size={20} aria-hidden /></span>{SITE.name}</a>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">{NAV.map(([id, l]) => link(id, l))}</nav>
          {user ? <Link to={homeFor(user.role)} className="btn btn-g">My dashboard</Link> : <Link to="/signin" className="btn btn-g">Sign in</Link>}
        <button role="switch" aria-checked={dark} aria-label="Dark mode" onClick={() => setTheme(dark ? 'light' : 'dark')} className="relative ml-2 h-9 w-[4.25rem] shrink-0 rounded-full border border-[var(--line)] bg-[var(--card)]">
          <span className="absolute inset-0 flex items-center justify-between px-2.5 mut"><Sun size={15} aria-hidden /><Moon size={15} aria-hidden /></span>
          <span className="absolute top-1 grid h-7 w-7 place-items-center rounded-full bg-[var(--brand)] text-[var(--on-brand)] transition-all duration-300" style={{ left: dark ? 'calc(100% - 2rem)' : '0.25rem' }}>{dark ? <Moon size={15} aria-hidden /> : <Sun size={15} aria-hidden />}</span></button>
       
        <button className="btn btn-g !px-0 w-11 lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <span className="relative h-5 w-5"><Menu size={20} className={`absolute inset-0 transition-all duration-300 ${open ? 'rotate-90 opacity-0' : ''}`} /><X size={20} className={`absolute inset-0 transition-all duration-300 ${open ? '' : '-rotate-90 opacity-0'}`} /></span></button>
      </div>
      <div id="mobile-menu" className="grid transition-[grid-template-rows] duration-300 lg:hidden" style={{ gridTemplateRows: open ? '1fr' : '0fr' }}>
        <div className="overflow-hidden" {...(open ? {} : { inert: '' } as object)}><nav aria-label="Mobile" className={`${wrap} flex flex-col gap-1 pb-4`}>
          {NAV.map(([id, l]) => link(id, l, true))}<button className="btn btn-p mt-2" onClick={() => go('courses')}>Explore Courses<ArrowRight size={16} aria-hidden /></button></nav></div></div>
    </header>)
}

/* ───────────────────────── Hero ───────────────────────── */
function Hero() {
  const { user } = useAuth(); const { saver } = usePrefs()
  return (
    <section id="home" className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full opacity-20 blur-3xl" style={{ background: 'var(--accent)' }} />
      <div className={`${wrap} relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]`}>
        <div className="up">
          <p className="eyebrow">{SITE.tagline}</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Build skills that carry you <span className="text-[var(--brand)]">further</span>, one clear step at a time.</h1>
          <p className="mut mt-5 max-w-xl text-lg">Structured, practical courses in software, data, security, business and engineering. Learn at a steady pace, build real things and know exactly what comes next.</p>
          <div className="mt-8 flex flex-wrap gap-3"><button className="btn btn-p" onClick={() => scrollToId('courses')}>Explore Courses<ArrowRight size={18} aria-hidden /></button>{user ? <Link to={homeFor(user.role)} className="btn btn-g">My dashboard</Link> : <Link to="/signin" className="btn btn-g">Sign in</Link>}</div>
          <ul className="mut mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">{['Practical projects', 'Clear learning paths', 'Ask before you commit'].map((t) => <li key={t} className="flex items-center gap-2"><Check size={16} className="text-[var(--brand)]" aria-hidden />{t}</li>)}</ul>
        </div>
        <div className="up relative mx-auto w-full max-w-lg" style={{ animationDelay: '.15s' }}>
          {saver ? <LearningPathArt className="drop-shadow-xl" /> : <img src="/hero-1024.webp" srcSet="/hero-640.webp 640w, /hero-1024.webp 1024w" sizes="(min-width: 1024px) 512px, 90vw" width={1024} height={683} fetchPriority="high" decoding="async"
            alt="A student smiling as she studies on a laptop at a tidy desk" className="h-auto w-full rounded-[28px] drop-shadow-xl" />}
          <div className="card float absolute -left-2 top-6 flex items-center gap-3 p-3 sm:-left-6"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--bg2)] text-[var(--brand)]"><Terminal size={20} aria-hidden /></span><div><p className="text-sm font-semibold">learning path</p><div className="mt-1.5 h-1.5 w-24 rounded-full bg-[var(--line)]"><div className="h-full w-2/3 rounded-full bg-[var(--brand)]" /></div></div></div>
          <div className="card float absolute -bottom-4 right-0 flex items-center gap-3 p-3 sm:-right-4" style={{ animationDelay: '2s' }}><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--bg2)] text-[var(--brand)]"><ListChecks size={20} aria-hidden /></span><div><p className="text-sm font-semibold">Structured path</p><p className="mut text-xs">Module by module</p></div></div>
        </div>
      </div>
    </section>)
}

/* ───────────────────────── Highlights and About ───────────────────────── */
function Highlights() {
  return (<section aria-label="Why learn here" className="alt py-10"><div className={`${wrap} grid gap-6 sm:grid-cols-2 lg:grid-cols-4`}>
    {HIGHLIGHTS.map(([I, t, d]) => <div key={t} className="flex gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--card)] text-[var(--brand)] ring-1 ring-[var(--line)]"><I size={20} aria-hidden /></span><div><h2 className="font-bold">{t}</h2><p className="mut mt-1 text-sm">{d}</p></div></div>)}</div></section>)
}
function About() {
  return (<section id="about" className="sec"><div className={`${wrap} grid items-center gap-12 lg:grid-cols-2`}>
    <div className="relative mx-auto h-72 w-full max-w-md sm:h-80" aria-hidden>
      <div className="card absolute inset-x-6 top-0 h-48 p-5"><div className="h-3 w-1/3 rounded bg-[var(--line)]" /><div className="mt-4 space-y-2">{[90, 70, 80].map((w) => <div key={w} className="h-2.5 rounded bg-[var(--bg2)]" style={{ width: `${w}%` }} />)}</div></div>
      {/* <div className="card absolute bottom-0 left-0 w-3/5 p-4"><div className="flex items-center gap-2 font-semibold"><Compass size={18} className="text-[var(--brand)]" />Learning path</div><div className="mt-3 flex gap-1.5">{[1, 2, 3, 4].map((n) => <span key={n} className="h-1.5 flex-1 rounded-full" style={{ background: n < 3 ? 'var(--brand)' : 'var(--line)' }} />)}</div></div> */}
       <LearningPathArt className="drop-shadow-xl" />
      <div className="card float absolute -left-2 top-6 flex items-center gap-3 p-3 sm:-left-6"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--bg2)] text-[var(--brand)]"><Terminal size={20} aria-hidden /></span><div><p className="text-sm font-semibold">Practical lab</p><div className="mt-1.5 h-1.5 w-24 rounded-full bg-[var(--line)]"><div className="h-full w-2/3 rounded-full bg-[var(--brand)]" /></div></div></div>
      <div className="card absolute bottom-6 right-0 grid h-24 w-24 place-items-center text-[var(--brand)]"><Users size={34} /></div></div>
    <div><p className="eyebrow">About {SITE.name}</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Learning that is practical, clear and paced for real life.</h2>
      <p className="mut mt-4">{SITE.name} is an education platform built around one idea: people learn best by doing. Our mission is to make useful technology and business skills approachable through well-structured courses.</p>
      <p className="mut mt-3">Every course breaks a subject into short modules with defined outcomes and hands-on tasks, so you can see your progress and apply what you learn straight away.</p>
      <h3 className="mt-6 font-bold">Who the courses are for</h3>
      <ul className="mt-3 flex flex-wrap gap-2">{['Students', 'Early-career professionals', 'Career changers', 'Curious self-learners'].map((t) => <li key={t} className="tag">{t}</li>)}</ul></div></div></section>)
}

/* ───────────────────────── Courses ───────────────────────── */
interface Filters { q: string; category: string; level: string }
const NO_FILTERS: Filters = { q: '', category: 'All', level: 'All' }
function Courses({ f, setF }: { f: Filters; setF: (f: Filters) => void }) {
  useVersion()
  const q = f.q.trim(), levels = ['All', ...Array.from(new Set(courses.map((c) => c.level)))], cats = ['All', ...liveCategories]
  const list = searchCourses(q).filter((c) => (f.category === 'All' || c.category === f.category) && (f.level === 'All' || c.level === f.level))
  const filtering = q !== '' || f.category !== 'All' || f.level !== 'All'
  const featured = filtering ? [] : list.filter((c) => c.featured), rest = filtering ? list : list.filter((c) => !c.featured)
  return (
    <section id="courses" className="sec alt"><div className={wrap}>
      <div className="max-w-2xl"><p className="eyebrow">Courses</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Find the course that fits your goals</h2>
        <p className="mut mt-3">Search the catalogue, open any course to see its curriculum, and enrol in a few taps.</p><p className="tag mt-4"><TriangleAlert size={14} aria-hidden />Demonstration course data</p></div>
      <div className="mt-8 grid gap-3 lg:grid-cols-[1fr_auto]">
        <div className="relative"><label htmlFor="c-q" className="sr-only">Search courses</label><Search size={18} className="mut absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden />
          <input id="c-q" type="search" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder="Search by topic, course or instructor" className="field !pl-10" autoComplete="off" /></div>
        <div><label htmlFor="c-lv" className="sr-only">Level</label><select id="c-lv" value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })} className="field">{levels.map((l) => <option key={l} value={l}>{l === 'All' ? 'All levels' : l}</option>)}</select></div></div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Categories">{cats.map((c) => <button key={c} className="chip" aria-pressed={f.category === c} onClick={() => setF({ ...f, category: c })}>{c}</button>)}</div>
      <p className="mut mt-5 text-sm" role="status" aria-live="polite">{list.length} {list.length === 1 ? 'course' : 'courses'} found{filtering && <> · <button className="font-semibold text-[var(--brand)] underline" onClick={() => setF(NO_FILTERS)}>Clear filters</button></>}</p>
      {list.length === 0 ? <div className="card mt-6 p-10 text-center"><Search className="mx-auto text-[var(--brand)]" size={32} aria-hidden /><p className="mt-3 text-lg font-bold">No courses match your search</p><p className="mut mt-1">Try a different word, or clear the filters to see everything.</p><button className="btn btn-p mt-5" onClick={() => setF(NO_FILTERS)}>Show all courses</button></div> : (<>
        {featured.length > 0 && <><p className="mt-6 font-bold">Featured courses</p><div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.map((c) => <CourseCard key={c.id} c={c} />)}</div></>}
        {rest.length > 0 && <>{featured.length > 0 && <p className="mt-10 font-bold">More courses</p>}<div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rest.map((c) => <CourseCard key={c.id} c={c} />)}</div></>}</>)}
    </div></section>)
}

/* Course-selection guide (used instead of testimonials: no genuine testimonials exist yet) */
function Guide({ apply }: { apply: (f: Partial<Filters>) => void }) {
  const items = [[Compass, 'New to the subject?', 'Start with beginner courses that assume no experience.', { level: 'Beginner' }], [Hammer, 'Want to build things?', 'Browse software and engineering courses.', { category: 'Software' }], [BrainCircuit, 'Curious about data and AI?', 'See the data and machine learning courses.', { category: 'Data & AI' }]] as const
  return (<section aria-labelledby="g-h" className="sec"><div className={wrap}><div className="max-w-2xl"><p className="eyebrow">Not sure where to begin?</p><h2 id="g-h" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Pick a starting point</h2></div>
    <div className="mt-8 grid gap-5 md:grid-cols-3">{items.map(([I, t, d, fl]) => <button key={t} onClick={() => apply(fl as Partial<Filters>)} className="card lift group p-6 text-left"><I className="text-[var(--brand)]" size={26} aria-hidden /><h3 className="mt-4 font-bold">{t}</h3><p className="mut mt-1 text-sm">{d}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand)]">Show courses<ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden /></span></button>)}</div></div></section>)
}

/* ───────────────────────── Benefits, steps, FAQ ───────────────────────── */
function Benefits() {
  return (<section id="benefits" className="sec"><div className={`${wrap} grid gap-10 lg:grid-cols-[0.8fr_1.2fr]`}>
    <div className="lg:sticky lg:top-28 lg:self-start"><p className="eyebrow">Learning Benefits</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Why learning here feels different</h2><p className="mut mt-4">Good courses remove guesswork. Here is what we design for in every course.</p></div>
    <ol className="grid gap-4 sm:grid-cols-2">{BENEFITS.map(([I, t, d], i) => <li key={t} className={`card p-6 ${i === 0 ? 'sm:col-span-2' : ''}`} style={i === 0 ? { background: 'var(--brand)', color: 'var(--on-brand)', borderColor: 'var(--brand)' } : undefined}>
      <div className="flex items-center justify-between"><I size={26} aria-hidden style={i === 0 ? undefined : { color: 'var(--brand)' }} /><span className="text-sm font-bold">0{i + 1}</span></div><h3 className="mt-4 text-lg font-bold">{t}</h3><p className={`mt-1 text-sm ${i === 0 ? '' : 'mut'}`} style={i === 0 ? { opacity: 0.9 } : undefined}>{d}</p></li>)}</ol></div></section>)
}
function Steps() {
  return (<section id="how" className="sec alt"><div className={wrap}><div className="max-w-2xl"><p className="eyebrow">How learning works</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">From first look to real skills</h2></div>
    <ol className="relative mt-10 grid gap-6 md:grid-cols-5"><div aria-hidden className="absolute left-[1.35rem] top-6 hidden h-[calc(100%-3rem)] w-px bg-[var(--line)] max-md:block md:left-[10%] md:top-[1.35rem] md:h-px md:w-[80%]" />
      {STEPS.map(([t, d], i) => <li key={t} className="relative flex gap-4 md:block md:text-center"><span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[var(--brand)] bg-[var(--card)] font-bold text-[var(--brand)] md:mx-auto">{i + 1}</span><div><h3 className="font-bold md:mt-4">{t}</h3><p className="mut mt-1 text-sm">{d}</p></div></li>)}</ol>
   </div></section>)
}
function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (<section id="faq" className="sec"><div className="mx-auto w-full max-w-3xl px-4 sm:px-6"><div className="text-center"><p className="eyebrow">FAQ</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Questions, answered</h2></div>
    <div className="card mt-10 divide-y divide-[var(--line)]">{FAQS.map(([q, a], i) => { const on = open === i; return (<div key={q}>
      <h3><button id={`fq-${i}`} aria-expanded={on} aria-controls={`fa-${i}`} onClick={() => setOpen(on ? null : i)} className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold">{q}<ChevronDown size={20} aria-hidden className={`shrink-0 text-[var(--brand)] transition-transform duration-300 ${on ? 'rotate-180' : ''}`} /></button></h3>
      <div id={`fa-${i}`} role="region" aria-labelledby={`fq-${i}`} className="grid transition-[grid-template-rows] duration-300" style={{ gridTemplateRows: on ? '1fr' : '0fr' }}><div className="overflow-hidden"><p className="mut px-5 pb-5">{a}</p></div></div></div>) })}</div></div></section>)
}

/* ───────────────────────── Contact and enquiry ───────────────────────── */
const emailOk = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim())
function Contact() {
  useVersion()
  const [sent, setSent] = useState<string | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState<Record<string, string>>({})
  const [f, setF] = useState({ name: '', email: '', phone: '', course: '', message: '' })
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); const er: Record<string, string> = {}
    if (f.name.trim().length < 2) er.name = 'Please enter your name (at least 2 characters).'
    if (!emailOk(f.email)) er.email = 'Enter a valid email address, like name@example.com.'
    if (f.phone.trim() !== '' && !/^[+()\d\s-]{7,20}$/.test(f.phone.trim())) er.phone = 'Enter a valid phone number, or leave this blank.'
    if (f.message.trim().length < 10) er.message = 'Please write at least 10 characters so we can help properly.'
    if (f.message.length > 1000) er.message = 'Please keep your message under 1000 characters.'
    setErr(er); if (Object.keys(er).length) return
    setBusy(true); await new Promise((r) => setTimeout(r, 400)); setBusy(false); setSent(f.name.trim().split(' ')[0]); setF({ name: '', email: '', phone: '', course: '', message: '' })
  }
  const E = (k: string) => err[k] && <p id={`${k}-e`} role="alert" className="err mt-1 text-sm">{err[k]}</p>
  const info = [[Mail, SITE.contact.email, 'Email'], [Phone, SITE.contact.phone, 'Phone'], [MapPin, SITE.contact.address, 'Address']] as const
  const shown = info.filter(([, v]) => v)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })
  return (<section id="contact" className="sec alt"><div className={`${wrap} grid gap-10 lg:grid-cols-[0.8fr_1.2fr]`}>
    <div><p className="eyebrow">Contact</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Questions before you start?</h2><p className="mut mt-4">Ask about a course, the requirements or how learning works. Choosing a course helps us give you a precise answer.</p>
      <ul className="mt-6 space-y-3">{shown.length ? shown.map(([I, v, l]) => <li key={l} className="flex items-center gap-3"><I size={18} className="text-[var(--brand)]" aria-label={l} />{v}</li>) : <li className="mut text-sm">Direct contact details will appear here once they are confirmed. The form is the best way to reach us for now.</li>}</ul></div>
    <div className="card p-6 sm:p-8">{sent ? (<div role="status" className="py-6 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--brand)] text-[var(--on-brand)]"><Check size={28} aria-hidden /></span><h3 className="mt-4 text-xl font-bold">Thank you, {sent}</h3>
      <p className="mut mx-auto mt-2 max-w-md">This is a demonstration. Your message was checked but not delivered to anyone, because no message service is connected yet.</p><button className="btn btn-g mt-6" onClick={() => setSent(null)}>Send another message</button></div>) : (
      <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="enq-name" className="mb-1.5 block font-medium">Full name</label><input id="enq-name" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={!!err.name} aria-describedby="name-e" className="field" />{E('name')}</div>
        <div><label htmlFor="enq-email" className="mb-1.5 block font-medium">Email</label><input id="enq-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} aria-invalid={!!err.email} aria-describedby="email-e" className="field" />{E('email')}</div>
        <div><label htmlFor="enq-phone" className="mb-1.5 block font-medium">Phone <span className="mut font-normal">(optional)</span></label><input id="enq-phone" type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} aria-invalid={!!err.phone} aria-describedby="phone-e" className="field" />{E('phone')}</div>
        <div><label htmlFor="enq-course" className="mb-1.5 block font-medium">Course <span className="mut font-normal">(optional)</span></label><select id="enq-course" value={f.course} onChange={set('course')} className="field"><option value="">General question</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
        <div className="sm:col-span-2"><label htmlFor="enq-msg" className="mb-1.5 block font-medium">Message</label><textarea id="enq-msg" rows={5} value={f.message} onChange={set('message')} aria-invalid={!!err.message} aria-describedby="message-e" className="field" />{E('message')}</div>
        <div className="sm:col-span-2"><button className="btn btn-p w-full sm:w-auto" disabled={busy}>{busy ? 'Checking…' : 'Send message'}<Send size={16} aria-hidden /></button></div>
      </form>)}</div></div></section>)
}

/* ───────────────────────── Footer ───────────────────────── */
function Footer({ categories, pickCategory }: { categories: string[]; pickCategory: (c: string) => void }) {
  const social = [[Facebook, 'facebook', 'Facebook'], [Instagram, 'instagram', 'Instagram'], [Twitter, 'x', 'X'], [Linkedin, 'linkedin', 'LinkedIn']] as const
  const links = social.filter(([, k]) => socialUrl(SITE.social[k]))
  const c = SITE.contact
  return (<footer className="border-t border-[var(--line)] bg-[var(--bg2)]"><div className={`${wrap} grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4`}>
    <div><p className="flex items-center gap-2 text-xl font-bold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-[var(--on-brand)]"><GraduationCap size={20} aria-hidden /></span>{SITE.name}</p><p className="mut mt-4 text-sm">{SITE.description}</p>
      {links.length > 0 && <p className="mt-4 flex gap-2">{links.map(([I, k, n]) => <a key={k} href={socialUrl(SITE.social[k])} aria-label={n} rel="noopener noreferrer" target="_blank" className="btn btn-g !min-h-10 w-10 !px-0"><I size={17} /></a>)}</p>}</div>
    <nav aria-label="Footer"><h2 className="font-bold">Quick links</h2><ul className="mut mt-4 space-y-2 text-sm">{NAV.map(([id, l]) => <li key={id}><a href={`#${id}`} onClick={(e) => { e.preventDefault(); scrollToId(id) }} className="hover:text-[var(--text)] hover:underline">{l}</a></li>)}</ul></nav>
    <nav aria-label="Course categories"><h2 className="font-bold">Course categories</h2><ul className="mut mt-4 space-y-2 text-sm">{categories.map((k) => <li key={k}><a href="#courses" onClick={(e) => { e.preventDefault(); pickCategory(k) }} className="hover:text-[var(--text)] hover:underline">{k}</a></li>)}</ul></nav>
    <div><h2 className="font-bold">Contact</h2><ul className="mut mt-4 space-y-2 text-sm">{c.email && <li>{c.email}</li>}{c.phone && <li>{c.phone}</li>}{c.address && <li>{c.address}</li>}{!c.email && !c.phone && !c.address && <li>Use the enquiry form and we will get back to you.</li>}</ul></div></div>
    <div className="border-t border-[var(--line)]"><div className={`${wrap} flex flex-col items-center justify-between gap-3 py-5 text-sm sm:flex-row`}><p className="mut">© {new Date().getFullYear()} {SITE.name}. Demonstration platform with sample course data.</p>
      <button className="btn btn-g !min-h-10" onClick={() => window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })}><ArrowUp size={16} aria-hidden />Back to top</button></div></div></footer>)
}

/* ───────────────────────── Page ───────────────────────── */
export default function Home() {
  const [theme, setTheme] = useTheme()
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  useVersion()
  useEffect(() => {
    document.title = `${SITE.name} | ${SITE.tagline}`
    let m = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m) }
    m.content = SITE.description
  }, [])
  const apply = (f: Partial<Filters>) => { setFilters({ ...NO_FILTERS, ...f }); setTimeout(() => scrollToId('courses'), 0) }
  return (
    <div className="ih" data-theme={theme}>
      <style>{CSS}</style>
      <Navbar theme={theme} setTheme={setTheme} />
      <main>
        <Hero /><Highlights /><About />
        <Courses f={filters} setF={setFilters} />
        <Guide apply={apply} /><Benefits /><Steps /><Faq />
        <Contact />
      </main>
      <Chatbot />
      <Footer categories={liveCategories} pickCategory={(k) => apply({ category: k })} />
    </div>)
}
