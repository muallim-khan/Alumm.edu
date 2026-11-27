import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { GraduationCap, Mail, Presentation, TriangleAlert, User, UserPlus } from 'lucide-react'
import SocialAuth, { OrDivider, type Provider } from './SocialAuth'
import AuthShell from '../../components/auth/AuthShell'
import PasswordField from '../../components/auth/PasswordField'
import { useAuth } from '../../context/AuthContext'
import { AuthError, homeFor } from '../../services/authService'
const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(60, 'Please keep your name under 60 characters.'),
  email: z.string().trim().email('Enter a valid email address, like name@example.com.'),
  password: z.string().min(8, 'Use at least 8 characters.').regex(/[A-Za-z]/, 'Include at least one letter.').regex(/\d/, 'Include at least one number.'),
  confirm: z.string(), role: z.enum(['student', 'instructor']),
  terms: z.boolean().refine((v) => v, 'Please accept to continue.'),
}).refine((d) => d.password === d.confirm, { path: ['confirm'], message: 'The passwords do not match.' })
type F = z.infer<typeof schema>
const roles = [['student', 'Student', 'Learn and track progress', GraduationCap], ['instructor', 'Instructor', 'Teach and manage courses', Presentation]] as const
export default function SignUp() {
  const { user, signUp, signInWithProvider } = useAuth(); const nav = useNavigate(); const [err, setErr] = useState('')
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', password: '', confirm: '', role: 'student', terms: false } })
  const pw = watch('password'); const [busyP, setBusyP] = useState<Provider | null>(null)
  const onProvider = async (p: Provider) => { setErr(''); setBusyP(p); try { await signInWithProvider(p) } catch (e) { setErr(e instanceof AuthError ? e.message : 'Could not sign you in with that provider.') } finally { setBusyP(null) } }
  if (user) return <Navigate to={homeFor(user.role)} replace />
  const onSubmit = async (d: F) => {
    setErr('')
    try { const u = await signUp({ name: d.name, email: d.email, password: d.password, role: d.role }); nav(homeFor(u.role), { replace: true }) }
    catch (e) { setErr(e instanceof AuthError ? e.message : 'Something went wrong. Please try again.') }
  }
  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute." headline="Start learning in minutes, not hours." points={['Choose how you want to use Alumm', 'Short, structured courses']}
      footer={<>Already have an account? <Link to="/signin" className="font-semibold text-[var(--brand)] underline">Sign in</Link></>}>
      <SocialAuth label="Sign up with" onProvider={onProvider} busy={busyP} disabled={isSubmitting} /><OrDivider>or sign up with email</OrDivider>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {err && <p role="alert" className="err flex gap-2 rounded-xl border border-current p-3 text-sm"><TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />{err}</p>}
        <fieldset><legend className="mb-1.5 font-medium">I am joining as</legend>
          <div className="grid grid-cols-2 gap-3">{roles.map(([v, l, d, I]) => <div key={v}><input type="radio" id={`r-${v}`} value={v} className="peer sr-only" {...register('role')} />
            <label htmlFor={`r-${v}`} className="card flex h-full cursor-pointer flex-col gap-1 p-4 !shadow-none peer-checked:border-[var(--brand)] peer-checked:bg-[var(--bg2)] peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--brand)]"><I size={20} className="text-[var(--brand)]" aria-hidden /><span className="font-semibold">{l}</span><span className="mut text-xs">{d}</span></label></div>)}</div></fieldset>
        <div><label htmlFor="su-name" className="mb-1.5 block font-medium">Full name</label><div className="relative"><User size={18} aria-hidden className="mut pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" /><input id="su-name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby="su-name-e" className="field !pl-11" {...register('name')} /></div>{errors.name && <p id="su-name-e" role="alert" className="err mt-1 text-sm">{errors.name.message}</p>}</div>
        <div><label htmlFor="su-email" className="mb-1.5 block font-medium">Email</label><div className="relative"><Mail size={18} aria-hidden className="mut pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" /><input id="su-email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby="su-email-e" className="field !pl-11" {...register('email')} /></div>{errors.email && <p id="su-email-e" role="alert" className="err mt-1 text-sm">{errors.email.message}</p>}</div>
        <PasswordField id="su-pw" label="Password" autoComplete="new-password" reg={register('password')} error={errors.password?.message} value={pw} meter hint="At least 8 characters, with a letter and a number." />
        <PasswordField id="su-cf" label="Confirm password" autoComplete="new-password" reg={register('confirm')} error={errors.confirm?.message} />
        <div><label className="flex items-start gap-3"><input type="checkbox" aria-describedby="su-terms-e" className="mt-1 h-5 w-5 shrink-0 accent-[var(--brand)]" {...register('terms')} />accept terms and condition</label>{errors.terms && <p id="su-terms-e" role="alert" className="err mt-1 text-sm">{errors.terms.message}</p>}</div>
        <button className="btn btn-p w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Create account'}<UserPlus size={18} aria-hidden /></button>
      </form>
    </AuthShell>)
}
