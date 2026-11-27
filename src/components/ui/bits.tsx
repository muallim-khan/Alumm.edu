import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
export const firstName = (n: string) => n.split(/\s+/).find((p) => !/^(dr|prof|engr|mal|mr|mrs|ms|mallam|alh|alhaji|hajiya)\.?$/i.test(p)) ?? n
export const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?'
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-[var(--brand)] font-bold text-[var(--on-brand)]" style={{ width: size, height: size, fontSize: size * 0.38 }}>{initials(name)}</span>
}
export function Bar({ pct, label }: { pct: number; label: string }) {
  return <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 w-full overflow-hidden rounded-full bg-[var(--line)]"><div className="grow h-full rounded-full bg-[var(--brand)]" style={{ width: `${pct}%` }} /></div>
}
/** One segment per module, filled by that module's completion. */
export function ModuleBar({ mods }: { mods: { id: string; title: string; pct: number }[] }) {
  return <div className="flex gap-1" role="img" aria-label={`Module progress: ${mods.map((m) => `${m.title} ${m.pct}%`).join(', ')}`}>{mods.map((m) => <span key={m.id} title={`${m.title}: ${m.pct}%`} className="relative h-2 flex-1 overflow-hidden rounded-full bg-[var(--line)]"><span className="grow absolute inset-y-0 left-0 bg-[var(--brand)]" style={{ width: `${m.pct}%` }} /></span>)}</div>
}
export function Ring({ pct, size = 88, label, children }: { pct: number; size?: number; label: string; children?: ReactNode }) {
  const r = (size - 12) / 2, c = 2 * Math.PI * r, p = Math.min(100, Math.max(0, pct))
  return (<div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${p}%`}>
    <svg width={size} height={size} className="-rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth="8" /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--brand)" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} style={{ transition: 'stroke-dashoffset .8s' }} /></svg>
    <span className="absolute inset-0 grid place-items-center text-center text-sm font-bold">{children ?? `${p}%`}</span></div>)
}
export function Empty({ icon: I, title, text, to, cta }: { icon: LucideIcon; title: string; text: string; to?: string; cta?: string }) {
  return (<div className="rounded-2xl border border-dashed border-[var(--fb)] p-8 text-center">
    <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[var(--bg2)] text-[var(--brand)]"><span aria-hidden className="deco absolute -right-2 -top-2 h-4 w-4 rounded-full bg-[var(--accent)] opacity-60" /><I size={28} aria-hidden /></span>
    <h3 className="mt-4 text-lg font-bold">{title}</h3><p className="mut mx-auto mt-1 max-w-sm">{text}</p>
    {to && cta && <Link to={to} className="btn btn-p mt-5">{cta}</Link>}</div>)
}
export const PageHead = ({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>{sub && <p className="mut mt-1">{sub}</p>}</div>{children}</div>)
