import { emit } from '../lib/storage'
/* Simulated authentication for the demo. Accounts live in this browser only.
   A real deployment must move this to a server: never trust client-side auth for real data. */
export type Role = 'student' | 'instructor' | 'admin'
export interface User { id: string; name: string; email: string; role: Role; createdAt: number; status?: 'active' | 'suspended' }
interface Stored extends User { salt: string; hash: string }
export class AuthError extends Error {
  constructor(public code: 'invalid' | 'taken' | 'locked' | 'storage' | 'suspended' | 'forbidden', message: string, public retryAfter?: number) { super(message) }
}
const USERS = 'alumm:users', SESSION = 'alumm:session', LOCKS = 'alumm:locks'
const MAX_TRIES = 5, LOCK_MS = 30_000, DAY = 86_400_000
export const DEMO_PASSWORD = 'Demo@1234'
export const DEMO_ACCOUNTS = [
  { role: 'student' as Role, label: 'Student', name: 'Amina Yusuf', email: 'student@alumm.example' },
  { role: 'instructor' as Role, label: 'Instructor', name: 'Dr. Hauwa Musa', email: 'instructor@alumm.example' },
  { role: 'admin' as Role, label: 'Admin', name: 'Site Administrator', email: 'admin@alumm.example' },
]
function read<T>(store: Storage, key: string, d: T): T { try { const v = store.getItem(key); return v ? (JSON.parse(v) as T) : d } catch { return d } }
function write(store: Storage, key: string, v: unknown) { try { store.setItem(key, JSON.stringify(v)); emit() } catch { throw new AuthError('storage', 'Your browser is blocking storage, so accounts cannot be saved. Turn off private mode or allow site data.') } }
const rand = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2))
async function hash(pw: string, salt: string): Promise<string> {
  try {
    const enc = new TextEncoder()
    const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits'])
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 100_000, hash: 'SHA-256' }, key, 256)
    return btoa(String.fromCharCode(...new Uint8Array(bits)))
  } catch { let h = 0; for (const c of salt + pw) h = (h * 31 + c.charCodeAt(0)) | 0; return 'fb' + h } // insecure-context fallback
}
const strip = ({ salt, hash: _h, ...u }: Stored): User => u
const users = () => read<Stored[]>(localStorage, USERS, [])
async function ensureSeed() {
  const list = users(), missing = DEMO_ACCOUNTS.filter((d) => !list.some((u) => u.email === d.email))
  if (!missing.length) return
  const seeded: Stored[] = []
  for (const d of missing) { const salt = rand(); seeded.push({ id: 'demo-' + d.role, name: d.name, email: d.email, role: d.role, createdAt: Date.now(), salt, hash: await hash(DEMO_PASSWORD, salt) }) }
  write(localStorage, USERS, [...list.filter((u) => !seeded.some((x) => x.id === u.id)), ...seeded])
}
const norm = (e: string) => e.trim().toLowerCase()
function startSession(u: User, remember: boolean) {
  const rec = { userId: u.id, exp: Date.now() + (remember ? 7 * DAY : DAY) }
  try { localStorage.removeItem(SESSION); sessionStorage.removeItem(SESSION) } catch { /* ignore */ }
  write(remember ? localStorage : sessionStorage, SESSION, rec)
}
export function getSession(): User | null {
  const rec = read<{ userId: string; exp: number } | null>(localStorage, SESSION, null) ?? read<{ userId: string; exp: number } | null>(sessionStorage, SESSION, null)
  if (!rec || rec.exp < Date.now()) return null
  const u = users().find((x) => x.id === rec.userId)
  return u && u.status !== 'suspended' ? strip(u) : null
}
export async function signUp(i: { name: string; email: string; password: string; role: Role }): Promise<User> {
  await ensureSeed()
  const email = norm(i.email), list = users()
  if (list.some((u) => u.email === email)) throw new AuthError('taken', 'An account with this email already exists. Try signing in instead.')
  const salt = rand()
  const u: Stored = { id: rand(), name: i.name.trim(), email, role: i.role === 'instructor' ? 'instructor' : 'student', createdAt: Date.now(), salt, hash: await hash(i.password, salt) }
  write(localStorage, USERS, [...list, u]); startSession(strip(u), true)
  return strip(u)
}
export async function signIn(i: { email: string; password: string; remember: boolean }): Promise<User> {
  await ensureSeed()
  const email = norm(i.email), locks = read<Record<string, { n: number; until: number }>>(localStorage, LOCKS, {})
  const lk = locks[email]
  if (lk && lk.until > Date.now()) { const s = Math.ceil((lk.until - Date.now()) / 1000); throw new AuthError('locked', `Too many attempts. Try again in ${s} seconds.`, s) }
  const u = users().find((x) => x.email === email)
  const ok = u ? (await hash(i.password, u.salt)) === u.hash : (await hash(i.password, 'x'), false)
  if (!u || !ok) {
    const n = (lk && lk.until <= Date.now() && lk.until !== 0 ? 0 : lk?.n ?? 0) + 1
    locks[email] = n >= MAX_TRIES ? { n: 0, until: Date.now() + LOCK_MS } : { n, until: 0 }
    write(localStorage, LOCKS, locks)
    if (n >= MAX_TRIES) throw new AuthError('locked', `Too many attempts. Try again in ${LOCK_MS / 1000} seconds.`, LOCK_MS / 1000)
    throw new AuthError('invalid', 'Incorrect email or password.')
  }
  if (u.status === 'suspended') throw new AuthError('suspended', 'This account has been suspended. Please contact an administrator.')
  delete locks[email]; write(localStorage, LOCKS, locks); startSession(strip(u), i.remember)
  return strip(u)
}
export function signOut() { try { localStorage.removeItem(SESSION); sessionStorage.removeItem(SESSION) } catch { /* ignore */ } }
export const homeFor = (r: Role) => (r === 'admin' ? '/admin' : r === 'instructor' ? '/instructor' : '/dashboard')

export function updateProfile(id: string, name: string): User | null {
  const list = users(), i = list.findIndex((u) => u.id === id)
  if (i < 0) return null
  list[i] = { ...list[i], name: name.trim() }; write(localStorage, USERS, list)
  return strip(list[i])
}

/* ---- Administrator tools ---- */
export const listUsers = (): User[] => users().map(strip).sort((a, b) => b.createdAt - a.createdAt)
const isDemo = (id: string) => id.startsWith('demo-')
export const isDemoAccount = isDemo
export async function createUser(i: { name: string; email: string; password: string; role: Role }): Promise<User> {
  const email = norm(i.email), list = users()
  if (list.some((u) => u.email === email)) throw new AuthError('taken', 'An account with this email already exists.')
  const salt = rand(), u: Stored = { id: rand(), name: i.name.trim(), email, role: i.role, createdAt: Date.now(), status: 'active', salt, hash: await hash(i.password, salt) }
  write(localStorage, USERS, [...list, u]); return strip(u)
}
function patch(actor: string, id: string, fn: (u: Stored, all: Stored[]) => Stored | null) {
  const all = users(), i = all.findIndex((u) => u.id === id)
  if (i < 0) throw new AuthError('forbidden', 'That user no longer exists.')
  const next = fn(all[i], all)
  if (next === null) all.splice(i, 1); else all[i] = next
  write(localStorage, USERS, all)
}
const lastAdmin = (all: Stored[], id: string) => all.filter((u) => u.role === 'admin' && u.id !== id && u.status !== 'suspended').length === 0
export function setUserRole(actor: string, id: string, role: Role) {
  patch(actor, id, (u, all) => { if (id === actor) throw new AuthError('forbidden', 'You cannot change your own role.'); if (u.role === 'admin' && role !== 'admin' && lastAdmin(all, id)) throw new AuthError('forbidden', 'At least one active administrator is required.'); return { ...u, role } })
}
export function setUserStatus(actor: string, id: string, status: 'active' | 'suspended') {
  patch(actor, id, (u, all) => { if (id === actor) throw new AuthError('forbidden', 'You cannot suspend your own account.'); if (status === 'suspended' && u.role === 'admin' && lastAdmin(all, id)) throw new AuthError('forbidden', 'At least one active administrator is required.'); return { ...u, status } })
}
export async function resetPassword(id: string, password: string) { const salt = rand(), h = await hash(password, salt); patch('', id, (u) => ({ ...u, salt, hash: h })) }
export function deleteUser(actor: string, id: string) {
  patch(actor, id, (u, all) => { if (id === actor) throw new AuthError('forbidden', 'You cannot delete your own account.'); if (isDemo(id)) throw new AuthError('forbidden', 'Built-in demo accounts cannot be deleted. You can suspend them instead.'); if (u.role === 'admin' && lastAdmin(all, id)) throw new AuthError('forbidden', 'At least one active administrator is required.'); return null })
}

/** Simulated social sign-in: signs the visitor in to a sample student account. No real Google, Apple or GitHub data is used. */
export async function signInWithProvider(p: 'google' | 'apple' | 'github'): Promise<User> {
  await ensureSeed()
  const email = `${p}.demo@alumm.example`; let u = users().find((x) => x.email === email)
  if (!u) { const salt = rand(); u = { id: 'prov-' + p, name: `${p[0].toUpperCase()}${p.slice(1)} Demo Learner`, email, role: 'student', createdAt: Date.now(), status: 'active', salt, hash: await hash(rand(), salt) }; write(localStorage, USERS, [...users(), u]) }
  if (u.status === 'suspended') throw new AuthError('suspended', 'This account has been suspended. Please contact an administrator.')
  startSession(strip(u), true); return strip(u)
}
