import { Flame, Lock, Trophy } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useVersion, dayKey } from '../../lib/storage'
import { activityByDay } from '../../services/progressService'
import { badges, streaks } from '../../services/achievementService'
import { weekDates, parseKey } from '../../services/plannerService'
import { PageHead } from '../../components/ui/bits'
export default function Achievements() {
  const { user } = useAuth(); useVersion(); const uid = user!.id, bd = badges(uid), st = streaks(uid), act = activityByDay(uid)
  const start = parseKey(weekDates()[0]); start.setDate(start.getDate() - 77)
  const cells = Array.from({ length: 84 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); const k = dayKey(d); return { k, n: act[k] ?? 0, future: k > dayKey(new Date()) } })
  const total = cells.reduce((s, c) => s + c.n, 0)
  return (<div><PageHead title="Achievements" sub="Badges unlock only when you actually do the thing." />
    <ul className="grid grid-cols-2 gap-4"><li className="card p-5"><Flame className="text-[var(--brand)]" aria-hidden /><p className="mt-2 text-3xl font-extrabold">{st.current}</p><p className="mut text-sm">Current streak (days)</p></li><li className="card p-5"><Trophy className="text-[var(--brand)]" aria-hidden /><p className="mt-2 text-3xl font-extrabold">{st.longest}</p><p className="mut text-sm">Longest streak (days)</p></li></ul>
    <section aria-labelledby="hm" className="card mt-6 p-6"><h2 id="hm" className="text-xl font-bold">Learning activity</h2><p className="mut text-sm">{total ? `${total} ${total === 1 ? 'lesson' : 'lessons'} completed in the last 12 weeks.` : 'No lessons completed yet. Your activity will appear here.'}</p>
      <div className="mt-4 overflow-x-auto pb-2"><div className="grid w-max grid-flow-col grid-rows-7 gap-1" role="img" aria-label="Calendar of lessons completed over the last 12 weeks">{cells.map((c) => <span key={c.k} title={`${c.k}: ${c.n} ${c.n === 1 ? 'lesson' : 'lessons'}`} className="h-4 w-4 rounded-[4px]" style={{ background: c.future ? 'transparent' : c.n ? 'var(--brand)' : 'var(--line)', opacity: c.n ? Math.min(1, 0.35 + c.n * 0.3) : 1 }} />)}</div></div></section>
    <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{bd.map((b) => <li key={b.id} className={`card p-5 ${b.unlocked ? '' : 'opacity-80'}`}><span className={`grid h-14 w-14 place-items-center rounded-2xl ${b.unlocked ? 'bg-[var(--brand)] text-[var(--on-brand)] pop' : 'bg-[var(--bg2)] mut'}`}>{b.unlocked ? <Trophy size={26} aria-hidden /> : <Lock size={22} aria-hidden />}</span>
      <h3 className="mt-3 text-lg font-bold">{b.title}</h3><p className="mut text-sm">{b.unlocked ? b.desc : b.hint}</p><p className="mt-2 text-sm font-semibold">{b.unlocked ? `Unlocked${b.at && isFinite(b.at) ? ' · ' + new Date(b.at).toLocaleDateString('en-NG') : ''}` : 'Locked'}</p></li>)}</ul></div>)
}
