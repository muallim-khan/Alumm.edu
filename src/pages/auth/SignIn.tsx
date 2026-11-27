// import { useEffect, useState } from 'react'
// import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
// import { useForm } from 'react-hook-form'
// import { zodResolver } from '@hookform/resolvers/zod'
// import { z } from 'zod'
// import { LogIn, TriangleAlert } from 'lucide-react'
// import AuthShell from '../../components/auth/AuthShell'
// import PasswordField from '../../components/auth/PasswordField'
// import { useAuth } from '../../context/AuthContext'
// import { AuthError, DEMO_ACCOUNTS, DEMO_PASSWORD, homeFor } from '../../services/authService'
// const schema = z.object({ email: z.string().trim().email('Enter a valid email address, like name@example.com.'), password: z.string().min(1, 'Enter your password.'), remember: z.boolean() })
// type F = z.infer<typeof schema>
// export default function SignIn() {
//   const { user, signIn } = useAuth(); const nav = useNavigate(); const from = (useLocation().state as { from?: string } | null)?.from
//   const [err, setErr] = useState(''); const [wait, setWait] = useState(0)
//   const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '', remember: true } })
//   useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); if (wait === 1) setErr(''); return () => clearTimeout(t) }, [wait])
//   if (user) return <Navigate to={from ?? homeFor(user.role)} replace />
//   const onSubmit = async (d: F) => {
//     setErr('')
//     try { const u = await signIn(d); nav(from ?? homeFor(u.role), { replace: true }) }
//     catch (e) { if (e instanceof AuthError) { setErr(e.message); if (e.code === 'locked') setWait(e.retryAfter ?? 30) } else setErr('Something went wrong. Please try again.') }
//   }
//   return (
//     <AuthShell title="Welcome back" subtitle="Sign in to continue your learning." headline="Pick up exactly where you left off." points={['Your progress is saved on this device', 'Works offline once installed', 'Light and dark modes']}
//       footer={<>New to Alumm? <Link to="/signup" className="font-semibold text-[var(--brand)] underline">Create an account</Link></>}>
//       <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
//         {err && <p role="alert" className="err flex gap-2 rounded-xl border border-current p-3 text-sm"><TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />{wait > 0 ? `Too many attempts. Try again in ${wait} seconds.` : err}</p>}
//         <div><label htmlFor="si-email" className="mb-1.5 block font-medium">Email</label><input id="si-email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby="si-email-e" className="field" {...register('email')} />{errors.email && <p id="si-email-e" role="alert" className="err mt-1 text-sm">{errors.email.message}</p>}</div>
//         <PasswordField id="si-pw" label="Password" autoComplete="current-password" reg={register('password')} error={errors.password?.message} />
//         <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-[var(--brand)]" {...register('remember')} />Keep me signed in </label>
//         <button className="btn btn-p w-full" disabled={isSubmitting || wait > 0}>{isSubmitting ? 'Signing in…' : 'Sign in'}<LogIn size={18} aria-hidden /></button>
//       </form>
//     </AuthShell>)
// }
// pages/auth/SignIn.tsx
import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, LogIn, Mail, TriangleAlert } from 'lucide-react'
import AuthShell from '../../components/auth/AuthShell'
import PasswordField from '../../components/auth/PasswordField'
import SocialAuth, { OrDivider, type Provider } from './SocialAuth'
import { useAuth } from '../../context/AuthContext'
import { AuthError, homeFor } from '../../services/authService'

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address, like name@example.com.'),
  password: z.string().min(1, 'Enter your password.'),
  remember: z.boolean(),
})
type F = z.infer<typeof schema>

export default function SignIn() {
  const { user, signIn, ...rest } = useAuth()
  // If you add social auth to AuthContext, this lights up automatically.
  const signInWithProvider = (rest as { signInWithProvider?: (p: Provider) => Promise<{ role: string }> })
    .signInWithProvider

  const nav = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from

  const [err, setErr] = useState('')
  const [wait, setWait] = useState(0)
  const [busyProvider, setBusyProvider] = useState<Provider | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: true },
  })

  /* lockout countdown */
  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  useEffect(() => {
    if (wait === 0) setErr('')
  }, [wait])

  if (user) return <Navigate to={from ?? homeFor(user.role)} replace />

  const onSubmit = async (d: F) => {
    setErr('')
    try {
      const u = await signIn(d)
      nav(from ?? homeFor(u.role), { replace: true })
    } catch (e) {
      if (e instanceof AuthError) {
        setErr(e.message)
        if (e.code === 'locked') setWait(e.retryAfter ?? 30)
      } else {
        setErr('Something went wrong. Please try again.')
      }
    }
  }

  const onProvider = async (p: Provider) => {
    setErr('')
    if (!signInWithProvider) {
      setErr('Social sign-in is not set up yet — please use your email and password.')
      return
    }
    setBusyProvider(p)
    try {
      const u = await signInWithProvider(p)
      // nav(from ?? homeFor(u.role), { replace: true })
    } catch (e) {
      setErr(e instanceof AuthError ? e.message : 'Could not sign you in with that provider.')
    } finally {
      setBusyProvider(null)
    }
  }

  const locked = wait > 0
  const disabled = isSubmitting || locked || !!busyProvider

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your learning."
      headline="Pick up exactly where you left off."
      points={['Your progress is saved on this device', 'Works offline once installed', 'Light and dark modes']}
      footer={
        <>
          New to Alumm?{' '}
          <Link to="/signup" className="font-semibold text-[var(--brand)] underline underline-offset-2">
            Create an account
          </Link>
        </>
      }
    >
      <SocialAuth onProvider={onProvider} busy={busyProvider} disabled={isSubmitting || locked} />

      <OrDivider />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {err && (
          <p
            role="alert"
            aria-live="polite"
            className="err flex items-start gap-2 rounded-xl border border-current p-3 text-sm"
          >
            <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
            <span>{locked ? `Too many attempts. Try again in ${wait} second${wait === 1 ? '' : 's'}.` : err}</span>
          </p>
        )}

        {/* email */}
        <div>
          <label htmlFor="si-email" className="mb-1.5 block font-medium">Email</label>
          <div className="relative">
            <Mail
              size={18}
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              id="si-email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder=""
              disabled={disabled}
              aria-invalid={!!errors.email}
              aria-describedby="si-email-e"
              className="field w-full pl-11"
              {...register('email')}
            />
          </div>
          {errors.email && (
            <p id="si-email-e" role="alert" className="err mt-1 text-sm">{errors.email.message}</p>
          )}
        </div>

        <PasswordField
          id="si-pw"
          label="Password"
          autoComplete="current-password"
          reg={register('password')}
          error={errors.password?.message}
        />

        {/* remember + forgot */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 select-none">
            <input
              type="checkbox"
              className="h-5 w-5 rounded accent-[var(--brand)]"
              {...register('remember')}
            />
            <span className="text-sm">Keep me signed in</span>
          </label>
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-[var(--brand)] underline-offset-2 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="btn btn-p group w-full" disabled={disabled}>
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" aria-hidden />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <LogIn size={18} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  )
}