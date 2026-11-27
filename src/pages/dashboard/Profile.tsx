import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useVersion } from '../../lib/storage'
import { useToast } from '../../components/ui/Toast'
import { Avatar, PageHead } from '../../components/ui/bits'
import { BUDGETS, GOALS, HOURS, INTERESTS, LEVELS, getPrefs, labelOf } from '../../services/onboardingService'
export default function Profile() {
  const { user, updateName } = useAuth(); useVersion(); const toast = useToast(); const [name, setName] = useState(user!.name); const [err, setErr] = useState('')
  const p = getPrefs(user!.id)
  const save = (e: React.FormEvent) => { e.preventDefault(); if (name.trim().length < 2) return setErr('Please enter your full name.'); setErr(''); updateName(name); toast('Profile updated.') }
  return (<div><PageHead title="My Profile" sub="Your account details and learning preferences." />
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card p-6" aria-labelledby="pf"><div className="flex items-center gap-4"><Avatar name={user!.name} size={64} /><div><h2 id="pf" className="text-xl font-bold">{user!.name}</h2><p className="mut text-sm">Student · Joined {new Date(user!.createdAt).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' })}</p></div></div>
        <form onSubmit={save} noValidate className="mt-6 space-y-4"><div><label htmlFor="pf-n" className="mb-1.5 block font-medium">Full name</label><input id="pf-n" className="field" value={name} aria-invalid={!!err} onChange={(e) => setName(e.target.value)} />{err && <p role="alert" className="err mt-1 text-sm">{err}</p>}</div>
          <div><label htmlFor="pf-e" className="mb-1.5 block font-medium">Email</label><input id="pf-e" className="field" value={user!.email} readOnly aria-readonly /></div><button className="btn btn-p">Save changes</button></form></section>
      <section className="card p-6" aria-labelledby="pr"><h2 id="pr" className="text-xl font-bold">Learning preferences</h2>
        {p.status === 'done' ? <dl className="mt-4 space-y-3 text-sm"><div><dt className="mut">Goal</dt><dd className="font-semibold">{labelOf(GOALS, p.goal)}</dd></div><div><dt className="mut">Interests</dt><dd className="mt-1 flex flex-wrap gap-2">{p.interests.map((i) => <span key={i} className="tag">{labelOf(INTERESTS, i)}</span>)}</dd></div><div><dt className="mut">Experience</dt><dd className="font-semibold">{labelOf(LEVELS, p.level)}</dd></div><div><dt className="mut">Time</dt><dd className="font-semibold">{labelOf(HOURS, p.hours)}</dd></div><div><dt className="mut">Budget</dt><dd className="font-semibold">{labelOf(BUDGETS, p.budget)}</dd></div></dl> : <p className="mut mt-4">You have not set your preferences yet. Answer five quick questions to get recommendations that fit you.</p>}
        <Link to="/onboarding?edit=1" className="btn btn-p mt-5">{p.status === 'done' ? 'Retake the questionnaire' : 'Personalise now'}</Link></section></div>
    <p className="mut mt-6 text-sm">This is a demonstration account stored in this browser only.</p></div>)
}
