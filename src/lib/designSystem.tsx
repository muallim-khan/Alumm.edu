import { createContext, useContext, type ReactNode } from 'react'
import { Moon, Sun, Type, Zap } from 'lucide-react'
import { usePrefs, type Theme } from '../context/PrefsContext'
export type { Theme }
/* Shared design tokens: Palette No. 1 (Soft White light, Midnight Navy dark) plus a high-contrast theme. */
export const THEME_CSS = `
.ih{--bg:#F8FAFC;--bg2:color-mix(in srgb,#123B66 4%,#F8FAFC);--card:#FFFFFF;--brand:#123B66;--on-brand:#FFFFFF;--accent:#38BDF8;--text:#172033;--mut:#55657A;--line:#E2E8F0;--fb:#7C8BA1;--nav:rgba(248,250,252,.85);
--shadow:0 1px 2px rgba(23,32,51,.05),0 10px 28px -14px rgba(18,59,102,.25);background:var(--bg);color:var(--text);color-scheme:light;min-height:100vh;font-family:'Bricolage Grotesque Variable',system-ui,sans-serif;transition:background .3s,color .3s}
.ih[data-theme=dark]{--bg:#080D18;--bg2:#101A2B;--card:#162338;--brand:#36D6F5;--on-brand:#080D18;--accent:#36D6F5;--text:#F4F7FB;--mut:#A3B2C7;--line:#27364B;--fb:#5B6E88;--nav:rgba(8,13,24,.85);
--shadow:0 1px 2px rgba(0,0,0,.4),0 14px 32px -16px rgba(0,0,0,.7);color-scheme:dark}
.ih a{color:inherit;text-decoration:none}.ih section{scroll-margin-top:5.5rem}.ih :focus-visible{outline:3px solid var(--brand);outline-offset:2px;border-radius:.5rem}
.ih .mut{color:var(--mut)}.ih .eyebrow{color:var(--brand);font-weight:700;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase}
.ih .card{background:var(--card);border:1px solid var(--line);border-radius:1rem;box-shadow:var(--shadow);transition:transform .25s,border-color .25s}
.ih .lift:hover{transform:translateY(-3px);border-color:var(--brand)}
.ih .btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:2.75rem;padding:0 1.25rem;border-radius:.75rem;font-weight:600;cursor:pointer;transition:transform .2s,box-shadow .2s,border-color .2s,filter .2s}
.ih .btn:hover{transform:translateY(-1px)}.ih .btn:active{transform:none}
.ih .btn-p{background:var(--brand);color:var(--on-brand)}.ih .btn-p:hover{filter:brightness(1.1);box-shadow:0 8px 20px -8px var(--brand)}
.ih .btn-g{background:var(--card);border:1px solid var(--line);color:var(--text)}.ih .btn-g:hover{border-color:var(--brand)}
.ih .chip{min-height:2.5rem;padding:0 1rem;border-radius:999px;border:1px solid var(--line);background:var(--card);font-weight:500;cursor:pointer;transition:all .2s}
.ih .chip:hover{border-color:var(--brand)}.ih .chip[aria-pressed=true]{background:var(--brand);color:var(--on-brand);border-color:var(--brand)}
.ih .field{width:100%;min-height:2.9rem;padding:.6rem .85rem;border-radius:.75rem;border:1px solid var(--fb);background:var(--bg);color:var(--text);font:inherit}
.ih .field[aria-invalid=true]{border-color:#DC2626}.ih .err{color:#B91C1C}.ih[data-theme=dark] .err{color:#FCA5A5}
.ih .tag{display:inline-flex;align-items:center;gap:.35rem;font-size:.8rem;font-weight:600;padding:.2rem .6rem;border-radius:999px;background:var(--bg2);border:1px solid var(--line)}
.ih .sec{padding:5rem 0}.ih .alt{background:var(--bg2);border-block:1px solid var(--line)}
@keyframes ih-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}.ih .up{animation:ih-up .7s backwards}
@keyframes ih-draw{from{stroke-dashoffset:520}to{stroke-dashoffset:0}}.ih .draw{stroke-dasharray:520;animation:ih-draw 1.8s .3s both ease-out}
@keyframes ih-float{50%{transform:translateY(-6px)}}.ih .float{animation:ih-float 6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.ih *{animation:none!important;transition:none!important;scroll-behavior:auto!important}.ih .draw{stroke-dasharray:none}}

.ih[data-theme=contrast]{--bg:#FFFFFF;--bg2:#F2F2F2;--card:#FFFFFF;--brand:#0A2540;--on-brand:#FFFFFF;--accent:#0369A1;--text:#000000;--mut:#1F2937;--line:#000000;--fb:#000000;--nav:rgba(255,255,255,.97);--shadow:none;color-scheme:light}
[data-saver=on] .ih *{animation:none!important;transition:none!important}[data-saver=on] .ih .deco{display:none!important}[data-saver=on] .ih .card{box-shadow:none}
@keyframes ih-sh{to{background-position:-200% 0}}.ih .skel{background:linear-gradient(90deg,var(--bg2),var(--line),var(--bg2));background-size:200% 100%;animation:ih-sh 1.4s infinite;border-radius:.75rem}
.ih .navi{display:flex;align-items:center;gap:.75rem;min-height:2.75rem;padding:0 .85rem;border-radius:.75rem;font-weight:500;color:var(--mut);transition:background .2s,color .2s}
.ih .navi:hover{background:var(--bg2);color:var(--text)}.ih .navi[aria-current=page]{background:var(--brand);color:var(--on-brand)}
@keyframes ih-pop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}.ih .pop{animation:ih-pop .4s backwards}
@keyframes ih-grow{from{width:0}}.ih .grow{animation:ih-grow .9s both ease-out}
.ih .tab{min-height:2.5rem;padding:0 1rem;border-radius:.65rem;font-weight:600;color:var(--mut)}.ih .tab[aria-selected=true]{background:var(--bg2);color:var(--text)}
@page{size:landscape;margin:8mm}@media print{body *{visibility:hidden!important}.cert-print,.cert-print *{visibility:visible!important}.cert-print{position:fixed!important;inset:0!important;margin:auto!important;box-shadow:none!important}}
`
export const useTheme = () => { const p = usePrefs(); return [p.theme, p.setTheme] as const }
export function Themed({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { theme } = usePrefs()
  return <div className={`ih ${className}`} data-theme={theme}><style>{THEME_CSS}</style>{children}</div>
}
import { useEffect, useState } from 'react'
export function useOnline() {
  const [on, setOn] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  useEffect(() => { const u = () => setOn(true), d = () => setOn(false); addEventListener('online', u); addEventListener('offline', d); return () => { removeEventListener('online', u); removeEventListener('offline', d) } }, [])
  return on
}
export function ThemeSwitch({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  const dark = theme === 'dark'
  return (
    <button role="switch" aria-checked={dark} aria-label="Dark mode" onClick={() => setTheme(dark ? 'light' : 'dark')} className="relative h-9 w-[4.25rem] shrink-0 rounded-full border border-[var(--line)] bg-[var(--card)]">
      <span className="mut absolute inset-0 flex items-center justify-between px-2.5"><Sun size={15} aria-hidden /><Moon size={15} aria-hidden /></span>
      <span className="absolute top-1 grid h-7 w-7 place-items-center rounded-full bg-[var(--brand)] text-[var(--on-brand)] transition-all duration-300" style={{ left: dark ? 'calc(100% - 2rem)' : '0.25rem' }}>{dark ? <Moon size={15} aria-hidden /> : <Sun size={15} aria-hidden />}</span>
    </button>)
}
/** Data Saver, text size and theme: the three always-available preference controls. */
export function QuickPrefs() {
  const p = usePrefs()
  const b = 'btn btn-g !px-0 w-11'
  return (<div className="flex items-center gap-2">
    <button className={b} aria-pressed={p.saver} onClick={() => p.setSaver(!p.saver)} title="Data Saver"><Zap size={18} className={p.saver ? 'fill-[var(--accent)]' : ''} aria-hidden /><span className="sr-only">Data Saver {p.saver ? 'on' : 'off'}</span></button>
    <button className={b} onClick={() => p.setSize(p.size >= 20 ? 16 : p.size + 2)} title="Text size"><Type size={18} aria-hidden /><span className="sr-only">Text size {p.size}. Press to increase</span></button>
    <ThemeSwitch theme={p.theme} setTheme={p.setTheme} />
  </div>)
}
