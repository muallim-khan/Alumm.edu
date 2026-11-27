import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, GraduationCap, ShieldCheck, Sparkles, WifiOff } from 'lucide-react'
import { THEME_CSS, ThemeSwitch, useOnline, useTheme } from '../../lib/designSystem'
import LearningPathArt from '../ui/LearningPathArt'
const ICONS = [Check]
interface Props { title: string; subtitle?: string; headline: string; points: string[]; footer?: ReactNode; children: ReactNode }
export default function AuthShell({ title, subtitle, headline, points, footer, children }: Props) {
  const [theme, setTheme] = useTheme(); const online = useOnline()
  return (
    <div className="ih" data-theme={theme}><style>{THEME_CSS}</style>
      <div className="lg:grid lg:min-h-screen lg:grid-cols-[1.05fr_minmax(0,1fr)]">
        <aside className="relative hidden overflow-hidden bg-[var(--hero)] text-[var(--on-hero)] lg:flex lg:flex-col lg:justify-between lg:gap-6 lg:p-12 xl:p-14">
          <div aria-hidden className="deco pointer-events-none absolute inset-0">
            <div className="absolute -left-24 -top-28 h-96 w-96 rounded-full bg-white/20 blur-3xl" /><div className="absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-black/25 blur-3xl" />
            <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: 'linear-gradient(to right,#fff 1px,transparent 1px),linear-gradient(to bottom,#fff 1px,transparent 1px)', backgroundSize: '48px 48px', maskImage: 'radial-gradient(ellipse at 25% 15%,black,transparent 72%)', WebkitMaskImage: 'radial-gradient(ellipse at 25% 15%,black,transparent 72%)' }} />
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/20" /><div className="absolute -right-10 -top-10 h-72 w-72 rounded-full border border-white/10" /></div>
          <Link to="/" className="relative z-10 inline-flex w-fit items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/30"><GraduationCap size={22} aria-hidden /></span><span className="text-lg font-bold tracking-tight">Alumm</span></Link>
          <div className="relative z-10 max-w-md">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium ring-1 ring-inset ring-white/25"><Sparkles size={14} aria-hidden />Learn anything, anywhere</p>
            <h2 className="mt-5 text-3xl font-bold leading-[1.15] tracking-tight xl:text-[2.5rem]">{headline}</h2>
            <ul className="mt-6 space-y-2.5">{points.map((p, i) => { const I = ICONS[i % ICONS.length]; return <li key={p} className="flex items-center gap-3 rounded-2xl bg-white/10 p-2.5 ring-1 ring-inset ring-white/15"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/20 ring-1 ring-inset ring-white/25"><I size={17} aria-hidden /></span><span className="text-sm leading-snug">{p}</span></li> })}</ul></div>
          <div className="relative z-10"><div className="mx-auto" style={{ maxWidth: 'min(22rem, 38vh)' }}><LearningPathArt className="drop-shadow-2xl" /></div>
            <p className="mt-4 flex items-center justify-center gap-2 text-xs opacity-90"><ShieldCheck size={14} aria-hidden />Your progress stays on your device · Demonstration platform</p></div>
        </aside>
        <div className="flex min-h-screen flex-col lg:min-h-0">
          <header className="flex items-center justify-between gap-3 p-4 sm:px-8"><Link to="/" className="btn btn-g !min-h-10 gap-2 text-sm"><ArrowLeft size={16} aria-hidden />Home</Link><ThemeSwitch theme={theme} setTheme={setTheme} /></header>
          <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 pb-12 sm:px-0">
            {!online && <p role="status" className="tag mb-4 self-start"><WifiOff size={14} aria-hidden />You are offline. This demo still works without a connection.</p>}
            <div className="card up p-6 sm:p-8">
              <p className="mb-5 flex items-center gap-2 text-lg font-bold lg:hidden"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--brand)] text-[var(--on-brand)]"><GraduationCap size={17} aria-hidden /></span>Alumm</p>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>{subtitle && <p className="mut mt-2">{subtitle}</p>}
              <div className="mt-6">{children}</div></div>
            {footer && <p className="mut mt-6 text-center">{footer}</p>}
          </main></div></div></div>)
}
