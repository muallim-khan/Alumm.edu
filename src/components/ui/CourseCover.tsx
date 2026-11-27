import { BookOpen, BrainCircuit, Briefcase, Code2, Cpu, ShieldCheck, type LucideIcon } from 'lucide-react'
import { usePrefs } from '../../context/PrefsContext'
export const catIcon = (c: string): LucideIcon => ({ Software: Code2, 'Data & AI': BrainCircuit, Security: ShieldCheck, Business: Briefcase, Engineering: Cpu } as Record<string, LucideIcon>)[c] ?? BookOpen
const grad: Record<string, [string, string]> = { Software: ['#123B66', '#38BDF8'], 'Data & AI': ['#0B2A4A', '#36D6F5'], Security: ['#0F2D4F', '#7DD3FC'], Business: ['#1B4B7A', '#BAE6FD'], Engineering: ['#102A43', '#38BDF8'] }
/** Lightweight SVG cover. Data Saver switches to a flat tile with no gradients or artwork. */
export default function CourseCover({ category, big }: { category: string; big?: boolean }) {
  const { saver } = usePrefs(), I = catIcon(category), [a, b] = grad[category] ?? ['#123B66', '#38BDF8'], id = 'g' + category.replace(/\W/g, '')
  if (saver) return <div aria-hidden className={`grid place-items-center bg-[var(--bg2)] text-[var(--brand)] ${big ? 'h-56' : 'h-32'}`}><I size={big ? 48 : 34} /></div>
  return (<div aria-hidden className={`relative overflow-hidden ${big ? 'h-56 sm:h-64' : 'h-32'}`}>
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full"><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="400" height="200" fill={`url(#${id})`} /><g stroke="#fff" strokeOpacity=".12">{[40, 80, 120, 160].map((y) => <line key={y} x1="0" x2="400" y1={y} y2={y} />)}{[80, 160, 240, 320].map((x) => <line key={x} y1="0" y2="200" x1={x} x2={x} />)}</g>
      <circle cx="330" cy="40" r="70" fill="#fff" fillOpacity=".14" /><circle cx="60" cy="190" r="60" fill="#fff" fillOpacity=".1" /><path d="M0 150 Q100 110 200 140 T400 100" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" /></svg>
    <span className="absolute bottom-4 left-4 grid h-12 w-12 place-items-center rounded-2xl bg-white/90 text-[#123B66] shadow-lg"><I size={26} /></span></div>)
}
