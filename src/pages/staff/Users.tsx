import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, UserPlus } from 'lucide-react'
import { useVersion } from '../../lib/storage'
import { useToast } from '../../components/ui/Toast'
import Modal from '../../components/ui/Modal'
import { Avatar, Bar, Empty, PageHead } from '../../components/ui/bits'
import { AuthError, createUser, isDemoAccount, listUsers, resetPassword, setUserRole, setUserStatus, type Role } from '../../services/authService'
import { learnerRows, removeUser } from '../../services/staffService'
import { StatusTag, useStaff } from './shared'
const pwOk = (p: string) => p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p)
const msg = (e: unknown) => (e instanceof AuthError ? e.message : 'Something went wrong. Please try again.')
function AddUser({ onClose }: { onClose: () => void }) {
  const toast = useToast(); const [f, setF] = useState({ name: '', email: '', password: '', role: 'student' as Role }); const [err, setErr] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); const er: Record<string, string> = {}
    if (f.name.trim().length < 2) er.name = 'Enter the full name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) er.email = 'Enter a valid email address.'
    if (!pwOk(f.password)) er.password = 'Use at least 8 characters with a letter and a number.'
    setErr(er); if (Object.keys(er).length) return
    setBusy(true); try { await createUser(f); toast(`${f.name.trim()} was added as ${f.role}.`); onClose() } catch (x) { setErr({ email: msg(x) }) } finally { setBusy(false) }
  }
  const e = (k: string) => err[k] && <p role="alert" className="err mt-1 text-sm">{err[k]}</p>
  return (<Modal title="Add a user" onClose={onClose}><form onSubmit={submit} noValidate className="mt-5 space-y-4">
    <div><label htmlFor="au-n" className="mb-1.5 block font-medium">Full name</label><input id="au-n" className="field" value={f.name} aria-invalid={!!err.name} onChange={(x) => setF({ ...f, name: x.target.value })} />{e('name')}</div>
    <div><label htmlFor="au-e" className="mb-1.5 block font-medium">Email</label><input id="au-e" type="email" className="field" value={f.email} aria-invalid={!!err.email} onChange={(x) => setF({ ...f, email: x.target.value })} />{e('email')}</div>
    <div><label htmlFor="au-p" className="mb-1.5 block font-medium">Temporary password</label><input id="au-p" type="text" autoComplete="off" className="field" value={f.password} aria-invalid={!!err.password} onChange={(x) => setF({ ...f, password: x.target.value })} />{e('password')}</div>
    <div><label htmlFor="au-r" className="mb-1.5 block font-medium">Role</label><select id="au-r" className="field" value={f.role} onChange={(x) => setF({ ...f, role: x.target.value as Role })}><option value="student">Student</option><option value="instructor">Instructor</option><option value="admin">Administrator</option></select></div>
    <div className="flex gap-3"><button className="btn btn-p" disabled={busy}>{busy ? 'Adding…' : 'Add user'}</button><button type="button" className="btn btn-g" onClick={onClose}>Cancel</button></div></form></Modal>)
}
function Manage({ id, me, onClose }: { id: string; me: string; onClose: () => void }) {
  useVersion(); const toast = useToast(); const u = listUsers().find((x) => x.id === id); const [role, setRole] = useState<Role>(u?.role ?? 'student'); const [pw, setPw] = useState(''); const [pwErr, setPwErr] = useState(''); const [del, setDel] = useState(false)
  useEffect(() => { if (!u) onClose() }, [u])
  if (!u) return null
  const self = u.id === me, rows = learnerRows().filter((r) => r.user.id === u.id)
  const act = (fn: () => void, ok: string) => { try { fn(); toast(ok) } catch (x) { toast(msg(x), 'err') } }
  return (<Modal title={`Manage ${u.name}`} wide onClose={onClose}>
    <div className="mt-4 flex items-center gap-3"><Avatar name={u.name} size={48} /><div><p className="font-semibold">{u.name}</p><p className="mut text-sm">{u.email} · Joined {new Date(u.createdAt).toLocaleDateString('en-NG')}</p></div><span className="ml-auto"><StatusTag s={u.status ?? 'active'} /></span></div>
    <div className="mt-6 grid gap-6 sm:grid-cols-2">
      <section aria-labelledby="mr"><h3 id="mr" className="font-bold">Role</h3><label htmlFor="mg-r" className="sr-only">Role</label><select id="mg-r" className="field mt-2" value={role} disabled={self} onChange={(e) => setRole(e.target.value as Role)}><option value="student">Student</option><option value="instructor">Instructor</option><option value="admin">Administrator</option></select>
        <button className="btn btn-p mt-3 !min-h-10" disabled={self || role === u.role} onClick={() => act(() => setUserRole(me, u.id, role), `Role changed to ${role}.`)}>Save role</button>{self && <p className="mut mt-1 text-xs">You cannot change your own role.</p>}</section>
      <section aria-labelledby="ms"><h3 id="ms" className="font-bold">Account access</h3><p className="mut mt-2 text-sm">{u.status === 'suspended' ? 'This user cannot sign in.' : 'This user can sign in.'}</p>
        <button className="btn btn-g mt-3 !min-h-10" disabled={self} onClick={() => act(() => setUserStatus(me, u.id, u.status === 'suspended' ? 'active' : 'suspended'), u.status === 'suspended' ? 'Account reactivated.' : 'Account suspended.')}>{u.status === 'suspended' ? 'Reactivate account' : 'Suspend account'}</button></section>
      <section aria-labelledby="mp" className="sm:col-span-2"><h3 id="mp" className="font-bold">Reset password</h3><div className="mt-2 flex flex-wrap gap-2"><div className="min-w-[14rem] flex-1"><label htmlFor="mg-p" className="sr-only">New temporary password</label><input id="mg-p" autoComplete="off" className="field" placeholder="New temporary password" value={pw} aria-invalid={!!pwErr} onChange={(e) => setPw(e.target.value)} /></div>
        <button className="btn btn-g" onClick={async () => { if (!pwOk(pw)) return setPwErr('Use at least 8 characters with a letter and a number.'); setPwErr(''); try { await resetPassword(u.id, pw); setPw(''); toast('Password reset. Share it with the user securely.') } catch (x) { toast(msg(x), 'err') } }}>Set password</button></div>{pwErr && <p role="alert" className="err mt-1 text-sm">{pwErr}</p>}</section></div>
    {u.role === 'student' && <section className="mt-6" aria-labelledby="mc"><h3 id="mc" className="font-bold">Learning progress</h3>{rows.length ? <ul className="mt-2 space-y-2">{rows.map((r) => <li key={r.course.id} className="flex items-center gap-3 text-sm"><span className="min-w-0 flex-1 truncate">{r.course.title}</span><span className="w-28"><Bar pct={r.p.pct} label={r.course.title} /></span><span className="w-10 text-right font-semibold">{r.p.pct}%</span></li>)}</ul> : <p className="mut mt-2 text-sm">Not enrolled in any course yet.</p>}</section>}
    <section className="mt-6 border-t border-[var(--line)] pt-5" aria-labelledby="mz"><h3 id="mz" className="font-bold">Delete user</h3><p className="mut mt-1 text-sm">Removes the account and all of its learning data on this device. This cannot be undone.</p>
      {!del ? <button className="btn btn-g mt-3 !min-h-10" disabled={self || isDemoAccount(u.id)} title={isDemoAccount(u.id) ? 'Built-in demo accounts cannot be deleted' : undefined} onClick={() => setDel(true)}>Delete user…</button>
        : <div className="mt-3 flex flex-wrap items-center gap-3"><p className="err font-semibold">Delete {u.name} permanently?</p><button className="btn btn-p !min-h-10" onClick={() => act(() => { removeUser(me, u.id); onClose() }, 'User deleted.')}>Yes, delete</button><button className="btn btn-g !min-h-10" onClick={() => setDel(false)}>Cancel</button></div>}</section></Modal>)
}
export default function Users() {
  const { user } = useStaff(); useVersion(); const [sp, setSp] = useSearchParams(); const [tab, setTab] = useState<'all' | Role>('all'), [q, setQ] = useState(''), [manage, setManage] = useState<string | null>(null), [add, setAdd] = useState(sp.get('add') === '1')
  const all = listUsers(), list = all.filter((u) => (tab === 'all' || u.role === tab) && `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()))
  const count = (r: Role) => all.filter((u) => u.role === r).length
  return (<div><PageHead title="Users" sub="Manage students, instructors and administrators."><button className="btn btn-p" onClick={() => setAdd(true)}><UserPlus size={18} aria-hidden />Add user</button></PageHead>
    <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter users">{([['all', `All (${all.length})`], ['student', `Students (${count('student')})`], ['instructor', `Instructors (${count('instructor')})`], ['admin', `Admins (${count('admin')})`]] as [string, string][]).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className="tab" onClick={() => setTab(k as 'all' | Role)}>{l}</button>)}</div>
    <div className="relative"><label htmlFor="uq" className="sr-only">Search users</label><Search size={18} className="mut absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden /><input id="uq" type="search" className="field !pl-10" placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} /></div>
    {list.length ? <ul className="mt-4 space-y-3">{list.map((u) => { const n = learnerRows().filter((r) => r.user.id === u.id).length; return <li key={u.id} className="card flex flex-wrap items-center gap-4 p-4"><Avatar name={u.name} size={42} /><div className="min-w-0 flex-1 basis-52"><p className="truncate font-semibold">{u.name}{u.id === user.id && <span className="mut font-normal"> (you)</span>}</p><p className="mut truncate text-sm">{u.email}</p></div>
      <div className="flex flex-wrap items-center gap-2"><span className="tag capitalize">{u.role}</span><StatusTag s={u.status ?? 'active'} />{u.role === 'student' && <span className="mut text-sm">{n} {n === 1 ? 'course' : 'courses'}</span>}</div><button className="btn btn-g !min-h-10" onClick={() => setManage(u.id)} aria-label={`Manage ${u.name}`}>Manage</button></li> })}</ul>
      : <div className="mt-4"><Empty icon={Search} title="No users found" text="Try a different search or tab." /></div>}
    {add && <AddUser onClose={() => { setAdd(false); if (sp.has('add')) setSp({}, { replace: true }) }} />}{manage && <Manage id={manage} me={user.id} onClose={() => setManage(null)} />}</div>)
}
