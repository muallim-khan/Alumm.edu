// components/auth/SocialAuth.tsx
import { Loader2 } from 'lucide-react'

export type Provider = 'google' | 'apple' | 'github'

export const GoogleIcon = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden focusable="false" {...p}>
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.64v3h3.86c2.26-2.09 3.56-5.17 3.56-8.88Z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z" />
    <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A11.99 11.99 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z" />
  </svg>
)

export const AppleIcon = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden focusable="false" {...p}>
    <path fill="currentColor" d="M16.36 12.78c.02 2.6 2.28 3.46 2.31 3.48-.02.06-.36 1.24-1.2 2.45-.72 1.05-1.47 2.1-2.65 2.12-1.16.02-1.53-.69-2.86-.69-1.32 0-1.74.67-2.83.71-1.14.04-2-1.13-2.73-2.18-1.49-2.15-2.63-6.08-1.1-8.73.76-1.32 2.12-2.15 3.6-2.17 1.12-.02 2.17.75 2.86.75.68 0 1.97-.93 3.32-.79.57.02 2.16.23 3.18 1.72-.08.05-1.9 1.11-1.88 3.31M14.3 4.9c.6-.73 1.01-1.74.9-2.75-.87.04-1.93.58-2.56 1.31-.56.64-1.05 1.68-.92 2.67.97.08 1.97-.5 2.58-1.23" />
  </svg>
)

export const GitHubIcon = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden focusable="false" {...p}>
    <path fill="currentColor" d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.55v-1.94c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.26 5.69.42.36.79 1.07.79 2.16v3.2c0 .3.2.66.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
  </svg>
)

const base =
  'inline-flex min-h-11 items-center justify-center gap-2.5 rounded-xl border border-current/25 ' +
  'bg-transparent px-4 text-sm font-medium transition ' +
  'hover:border-[var(--brand)] hover:bg-[var(--brand)]/5 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 ' +
  'disabled:cursor-not-allowed disabled:opacity-60'

interface Props {
  onProvider: (p: Provider) => void
  busy?: Provider | null
  disabled?: boolean
  /** Defaults to "Continue with" — pass "Sign up with" on the signup page. */
  label?: string
}

export default function SocialAuth({
  onProvider, busy, disabled, label = 'Continue with',
}: Props) {
  const off = disabled || !!busy
  return (
    <div className="space-y-3">
      <button type="button" className={`${base} w-full`} disabled={off} onClick={() => onProvider('google')}>
        {busy === 'google' ? <Loader2 size={18} className="animate-spin" /> : <GoogleIcon />}
        {label} Google
      </button>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" className={base} disabled={off} onClick={() => onProvider('apple')} aria-label={`${label} Apple`}>
          {busy === 'apple' ? <Loader2 size={18} className="animate-spin" /> : <AppleIcon />}
          Apple
        </button>
        <button type="button" className={base} disabled={off} onClick={() => onProvider('github')} aria-label={`${label} GitHub`}>
          {busy === 'github' ? <Loader2 size={18} className="animate-spin" /> : <GitHubIcon />}
          GitHub
        </button>
      </div>
      <p className="text-xs text-[var(--muted)]">Demo only: this signs you in to a sample account. No Google, Apple or GitHub data is used.</p>
    </div>
  )
}

export function OrDivider({ children = 'or continue with email' }: { children?: React.ReactNode }) {
  return (
    <div className="my-6 flex items-center gap-3">
      <span className="h-px flex-1 bg-current opacity-20" />
      <span className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">{children}</span>
      <span className="h-px flex-1 bg-current opacity-20" />
    </div>
  )
}