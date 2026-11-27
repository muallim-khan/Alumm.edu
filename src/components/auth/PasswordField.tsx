import { useState } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { Eye, EyeOff, Lock } from 'lucide-react'
export const strength = (p: string) => { let s = 0; if (p.length >= 8) s++; if (p.length >= 12) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++; return p ? Math.max(1, s) : 0 }
const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
export default function PasswordField({ id, label, reg, error, autoComplete, value, meter, hint }: { id: string; label: string; reg: UseFormRegisterReturn; error?: string; autoComplete: string; value?: string; meter?: boolean; hint?: string }) {
  const [show, setShow] = useState(false)
  const sc = strength(value ?? '')
  return (<div>
    <label htmlFor={id} className="mb-1.5 block font-medium">{label}</label>
    <div className="relative"><Lock size={18} className="mut pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden /><input id={id} type={show ? 'text' : 'password'} autoComplete={autoComplete} aria-invalid={!!error} aria-describedby={`${id}-e ${id}-h`} className="field !pl-11 !pr-12" {...reg} />
      <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'} className="mut absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg hover:text-[var(--text)]">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
    {hint && <p id={`${id}-h`} className="mut mt-1 text-sm">{hint}</p>}
    {meter && <div className="mt-2" aria-live="polite"><div className="flex gap-1" aria-hidden>{[1, 2, 3, 4].map((n) => <span key={n} className="h-1.5 flex-1 rounded-full transition-colors" style={{ background: n <= sc ? 'var(--brand)' : 'var(--line)' }} />)}</div>{sc > 0 && <p className="mut mt-1 text-sm">Password strength: <strong className="text-[var(--text)]">{labels[sc]}</strong></p>}</div>}
    {error && <p id={`${id}-e`} role="alert" className="err mt-1 text-sm">{error}</p>}
  </div>)
}
