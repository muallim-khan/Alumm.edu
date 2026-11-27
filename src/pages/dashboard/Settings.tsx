import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useVersion } from '../../lib/storage'
import { usePrefs, type Theme } from '../../context/PrefsContext'
import { useToast } from '../../components/ui/Toast'
import Modal from '../../components/ui/Modal'
import { PageHead } from '../../components/ui/bits'
import { offlineList, removeOffline, resetLearning } from '../../services/progressService'
export default function Settings() {
  const { user, signOut } = useAuth(); useVersion(); const p = usePrefs(); const toast = useToast(); const nav = useNavigate(); const [confirm, setConfirm] = useState(false)
  const n = offlineList(user!.id).length
  const card = 'card p-6'
  return (<div className="max-w-3xl"><PageHead title="Settings" sub="Appearance, data use and your saved learning data." />
    <section className={card} aria-labelledby="ap"><h2 id="ap" className="text-xl font-bold">Appearance</h2>
      <fieldset className="mt-4"><legend className="mb-2 font-medium">Theme</legend><div className="grid gap-3 sm:grid-cols-3">{([['light', 'Light'], ['dark', 'Dark'], ['contrast', 'High contrast']] as [Theme, string][]).map(([v, l]) => <label key={v} className="card flex min-h-12 cursor-pointer items-center gap-3 p-3 !shadow-none has-[:checked]:border-[var(--brand)] has-[:checked]:bg-[var(--bg2)]"><input type="radio" name="theme" className="h-5 w-5 accent-[var(--brand)]" checked={p.theme === v} onChange={() => p.setTheme(v)} />{l}</label>)}</div></fieldset>
      <div className="mt-5"><label htmlFor="ts" className="mb-1.5 block font-medium">Text size: {p.size}px</label><input id="ts" type="range" min={16} max={20} step={2} value={p.size} onChange={(e) => p.setSize(Number(e.target.value))} className="w-full accent-[var(--brand)]" /></div></section>
    <section className={`${card} mt-6`} aria-labelledby="ds"><h2 id="ds" className="text-xl font-bold">Data Saver</h2><p className="mut mt-1">Hides decorative artwork and course illustrations, turns off animations and blur effects. Lessons are text-only already. It switches on by itself on a slow connection or when your browser’s own Data Saver is on, and you can change it here any time.</p>
      <label className="mt-4 flex min-h-11 items-center gap-3 font-medium"><input type="checkbox" role="switch" className="h-5 w-5 accent-[var(--brand)]" checked={p.saver} onChange={(e) => p.setSaver(e.target.checked)} />Data Saver is {p.saver ? 'on' : 'off'}</label></section>
    <section className={`${card} mt-6`} aria-labelledby="dt"><h2 id="dt" className="text-xl font-bold">Your data on this device</h2><p className="mut mt-1">Everything is stored in this browser only. It is not synced to other devices.</p>
      <div className="mt-4 flex flex-wrap gap-3"><button className="btn btn-g" disabled={!n} onClick={() => { offlineList(user!.id).forEach((i) => removeOffline(user!.id, i.lessonId)); toast('Offline library cleared.', 'info') }}>Clear offline library ({n})</button><button className="btn btn-g" onClick={() => setConfirm(true)}>Reset my learning data</button><button className="btn btn-g" onClick={() => { signOut(); nav('/', { replace: true }) }}>Sign out</button></div></section>
    {confirm && <Modal title="Reset learning data?" onClose={() => setConfirm(false)}><p className="mut mt-3">This removes your enrolments, progress, saved courses, planner and offline lessons on this device. Your account and preferences stay. This cannot be undone.</p><div className="mt-6 flex gap-3"><button className="btn btn-p" onClick={() => { resetLearning(user!.id); setConfirm(false); toast('Your learning data was reset.', 'info') }}>Yes, reset</button><button className="btn btn-g" onClick={() => setConfirm(false)}>Cancel</button></div></Modal>}</div>)
}
