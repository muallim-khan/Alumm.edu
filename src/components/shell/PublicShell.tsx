import { Link, NavLink, Outlet } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'
import { Themed, QuickPrefs } from '../../lib/designSystem'
import { useAuth } from '../../context/AuthContext'
import { homeFor } from '../../services/authService'
import Footer from '../Footer'
import Chatbot from '../LazyChatbot'
export default function PublicShell() {
  const { user } = useAuth()
  return (<Themed>
    <a className="skip" href="#main">Skip to content</a>
    <header className="sticky top-0 z-30 border-b border-[var(--line)]" style={{ background: 'var(--nav)', backdropFilter: 'blur(12px)' }}>
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 sm:px-6">
        <Link to="/" className="mr-auto flex items-center gap-2 text-xl font-bold" aria-label="Alumm home"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-[var(--on-brand)]"><GraduationCap size={20} aria-hidden /></span>Alumm</Link>
        <nav aria-label="Main" className="flex items-center gap-1"><NavLink to="/" end className="navi !min-h-10">Home</NavLink><NavLink to="/courses" className="navi !min-h-10">Courses</NavLink></nav>
        <QuickPrefs />
        {user ? <Link to={homeFor(user.role)} className="btn btn-p !min-h-10">My dashboard</Link> : <Link to="/signin" className="btn btn-p !min-h-10">Sign in</Link>}
      </div></header>
    <main id="main" className="min-h-[70vh]"><Outlet /></main>
    <Footer /><Chatbot />
  </Themed>)
}
