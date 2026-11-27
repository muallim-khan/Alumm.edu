import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, KeyRound, Mail, TriangleAlert } from 'lucide-react'
import AuthShell from '../../components/auth/AuthShell'
import { listUsers, resetPassword } from '../../services/authService'
export default function ForgotPassword() {
  const [f, setF] = useState({ email: '', pw: '', cf: '' }), [err, setErr] = useState(''), [done, setDone] = useState(false), [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('')
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return setErr('Enter a valid email address, like name@example.com.')
    if (f.pw.length < 8 || !/[A-Za-z]/.test(f.pw) || !/\d/.test(f.pw)) return setErr('Use at least 8 characters with a letter and a number.')
    if (f.pw !== f.cf) return setErr('The passwords do not match.')
    const u = listUsers().find((x) => x.email === f.email.trim().toLowerCase())
    if (!u) return setErr('No account on this device uses that email.')
    setBusy(true); try { await resetPassword(u.id, f.pw); setDone(true) } finally { setBusy(false) }
  }
  return (
    <AuthShell title="Reset your password" subtitle="Demo only: a real product would email you a reset link. Here you set a new password directly." headline="Locked out? Let’s get you back in." points={['Works for accounts on this device', 'Your new password is stored hashed', 'Then sign in as usual']}
      footer={<>Remembered it? <Link to="/signin" className="font-semibold text-[var(--brand)] underline">Back to sign in</Link></>}>
      {done ? <div role="status" className="py-4 text-center"><CheckCircle2 className="mx-auto text-[var(--brand)]" size={40} aria-hidden /><h2 className="mt-3 text-xl font-bold">Password updated</h2><Link to="/signin" className="btn btn-p mt-5">Sign in</Link></div> : (
        <form onSubmit={submit} noValidate className="space-y-5">
          {err && <p role="alert" className="err flex gap-2 rounded-xl border border-current p-3 text-sm"><TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />{err}</p>}
          <div><label htmlFor="fp-e" className="mb-1.5 block font-medium">Email</label><div className="relative"><Mail size={18} aria-hidden className="mut pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" /><input id="fp-e" type="email" autoComplete="email" className="field !pl-11" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div></div>
          <div><label htmlFor="fp-p" className="mb-1.5 block font-medium">New password</label><div className="relative"><KeyRound size={18} aria-hidden className="mut pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" /><input id="fp-p" type="password" autoComplete="new-password" className="field !pl-11" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} /></div></div>
          <div><label htmlFor="fp-c" className="mb-1.5 block font-medium">Confirm new password</label><div className="relative"><KeyRound size={18} aria-hidden className="mut pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" /><input id="fp-c" type="password" autoComplete="new-password" className="field !pl-11" value={f.cf} onChange={(e) => setF({ ...f, cf: e.target.value })} /></div></div>
          <button className="btn btn-p w-full" disabled={busy}>{busy ? 'Saving…' : 'Set new password'}</button></form>)}
    </AuthShell>)
}
