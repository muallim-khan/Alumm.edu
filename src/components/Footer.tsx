import { useState } from 'react'
import { Link } from 'react-router-dom'
import { categories } from '../services/courseService'
const links = [['/', 'Home'], ['/courses', 'Courses'], ['/signin', 'Sign in'], ['/signup', 'Create account']]
export default function Footer() {
  const [email, setEmail] = useState(''), [msg, setMsg] = useState(''), [bad, setBad] = useState(false)
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setBad(true); setMsg('Enter a valid email, like name@example.com'); return }
    try { const k = 'alumm:newsletter', l: string[] = JSON.parse(localStorage.getItem(k) || '[]'); if (!l.includes(email.trim())) l.push(email.trim()); localStorage.setItem(k, JSON.stringify(l)) } catch { /* storage unavailable */ }
    setBad(false); setMsg('You are on the list. (Demo: saved on this device only.)'); setEmail('')
  }
  const h = 'mb-4 font-bold text-gold', a = 'text-onfoot no-underline hover:underline'
  return (
    <footer className="bg-foot pb-24 text-onfoot md:pb-0">
      <div className="mx-auto max-w-6xl px-4 pt-14 text-center">
        <h2 className="text-3xl font-bold text-gold">Stay in the loop</h2><p className="mt-2">Get new courses and study tips. No spam.</p><div className="mx-auto mt-3 h-1 w-16 rounded bg-gold" />
        <form onSubmit={submit} noValidate className="mx-auto mt-6 flex max-w-lg flex-col gap-2 sm:flex-row">
          <div className="flex-1 text-left"><label htmlFor="nl" className="sr-only">Email address</label><input id="nl" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={bad} aria-describedby="nl-msg" className="h-12 w-full rounded-lg bg-white px-3 text-black" /></div>
          <button className="h-12 rounded-lg bg-accent px-6 font-bold text-onaccent">Subscribe</button></form>
        <p id="nl-msg" role="status" className="mt-2 min-h-6 text-sm">{msg}</p></div>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div><Link to="/" className="flex items-center gap-2 text-xl font-bold text-onfoot no-underline"><span className="grid h-10 w-10 place-items-center rounded-lg border border-gold text-gold">A</span>Alumm</Link>
          <p className="mt-4 text-sm">Fast, low-data learning for students and young professionals in Nigeria. Practical courses, offline lessons and certificates.</p></div>
        <nav aria-label="Quick links"><h3 className={h}>Quick Links</h3><ul className="space-y-2 text-sm">{links.map(([to, l]) => <li key={to}><Link className={a} to={to}>{l}</Link></li>)}</ul></nav>
        <nav aria-label="Categories"><h3 className={h}>Categories</h3><ul className="space-y-2 text-sm">{categories.map((c) => <li key={c}><Link className={a} to={`/courses?cat=${encodeURIComponent(c)}`}>{c}</Link></li>)}</ul></nav>
        <div><h3 className={h}>Contact</h3><ul className="space-y-3 text-sm"><li>Use the <a className="underline" href="/#contact">contact form</a> on the home page and we will get back to you.</li></ul></div></div>
      <div className="border-t border-white/15 px-4 py-5 text-center text-xs">© 2026 Alumm. Fictitious demonstration platform. All names and data are made up.</div>
    </footer>)
}
