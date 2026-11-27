import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Award, BookOpen, Bookmark, CalendarDays, CloudDownload, Compass, GraduationCap, LayoutDashboard, LogOut, Menu, Settings, Trophy, User, WifiOff, X, Wifi } from 'lucide-react'
import { Themed, QuickPrefs, useOnline } from '../../lib/designSystem'
import { useAuth } from '../../context/AuthContext'
import { Avatar } from '../ui/bits'
import Chatbot from '../LazyChatbot'
const NAV = [['/dashboard', 'Overview', LayoutDashboard], ['/dashboard/learning', 'My Learning', BookOpen], ['/dashboard/discover', 'Discover Courses', Compass], ['/dashboard/planner', 'My Study Planner', CalendarDays], ['/dashboard/saved', 'Saved Courses', Bookmark], ['/dashboard/offline', 'Offline Library', CloudDownload], ['/dashboard/achievements', 'Achievements', Trophy], ['/dashboard/certificates', 'Certificates', Award], ['/dashboard/profile', 'My Profile', User], ['/dashboard/settings', 'Settings', Settings]] as const
const TABS = [['/dashboard', 'Home', LayoutDashboard], ['/dashboard/learning', 'Learning', BookOpen], ['/dashboard/discover', 'Discover', Compass], ['/dashboard/planner', 'Planner', CalendarDays]] as const
type NavItem = readonly [string, string, typeof LayoutDashboard]
export default function DashboardShell({ nav: items = NAV, tabs = TABS, root = '/dashboard', chat = true }: { nav?: readonly NavItem[]; tabs?: readonly NavItem[]; root?: string; chat?: boolean }) {
  const { user, signOut } = useAuth(); const nav = useNavigate(); const loc = useLocation(); const online = useOnline()
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(false) }, [loc.pathname])
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [open])
  if (!user) return null
  const links = (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">{items.map(([to, l, I]) => <NavLink key={to} to={to} end={to === root} className="navi"><I size={19} aria-hidden />{l}</NavLink>)}</nav>)
  const brand = <Link to={root} className="flex items-center gap-2 text-xl font-bold" aria-label="Alumm dashboard"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-[var(--on-brand)]"><GraduationCap size={20} aria-hidden /></span>Alumm</Link>
  const me = (
    <div className="border-t border-[var(--line)] pt-4"><div className="flex items-center gap-3"><Avatar name={user.name} /><div className="min-w-0"><p className="truncate font-semibold">{user.name}</p><p className="mut truncate text-xs">{user.email}</p><p className="tag mt-1 capitalize">{user.role}</p></div></div>
      <button className="btn btn-g mt-3 w-full !min-h-10" onClick={() => { signOut(); nav('/', { replace: true }) }}><LogOut size={16} aria-hidden />Sign out</button></div>)
  return (<Themed>
    <a className="skip" href="#main">Skip to content</a>
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col justify-between overflow-y-auto border-r border-[var(--line)] bg-[var(--card)] p-4 lg:flex"><div className="space-y-6">{brand}{links}</div>{me}</aside>
    <div className="lg:pl-64">
      <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-2 sm:px-6" style={{ background: 'var(--nav)', backdropFilter: 'blur(12px)' }}>
        <div className="lg:hidden">{brand}</div>
        <div className="hidden sm:block"><p role="status" className="tag">{online ? <><Wifi size={14} aria-hidden />Online</> : <><WifiOff size={14} aria-hidden />Offline: saved lessons still open</>}</p></div>
        {!online && <WifiOff size={18} className="sm:hidden" aria-label="Offline" />}
        <div className="ml-auto"><QuickPrefs /></div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12"><div key={loc.pathname} className="up"><Outlet /></div></main>
    </div>
    <nav aria-label="Quick navigation" style={{ gridTemplateColumns: `repeat(${tabs.length + 1}, 1fr)` }} className="fixed inset-x-0 bottom-0 z-30 grid border-t border-[var(--line)] bg-[var(--card)] pb-[env(safe-area-inset-bottom)] lg:hidden">
      {tabs.map(([to, l, I]) => <NavLink key={to} to={to} end={to === root} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${isActive ? 'text-[var(--brand)]' : 'mut'}`}><I size={20} aria-hidden />{l}</NavLink>)}
      <button onClick={() => setOpen(true)} aria-expanded={open} aria-controls="drawer" className="mut flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium"><Menu size={20} aria-hidden />More</button>
    </nav>
    {open && <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="Close menu" tabIndex={-1} className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
      <aside id="drawer" role="dialog" aria-modal="true" aria-label="Menu" className="pop absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col justify-between overflow-y-auto bg-[var(--card)] p-4"><div className="space-y-6"><div className="flex items-center justify-between">{brand}<button autoFocus onClick={() => setOpen(false)} aria-label="Close menu" className="btn btn-g !min-h-10 w-10 !px-0"><X size={18} /></button></div>{links}</div>{me}</aside></div>}
    {chat && <Chatbot />}
  </Themed>)
}
