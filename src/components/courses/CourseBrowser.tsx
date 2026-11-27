import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { categories, searchCourses } from '../../services/courseService'
import CourseCard from './CourseCard'
import { Empty } from '../ui/bits'
export default function CourseBrowser() {
  const [sp, setSp] = useSearchParams(); const [q, setQ] = useState(''); const [level, setLevel] = useState('All'); const [fee, setFee] = useState('All')
  const cat = sp.get('cat') || 'All'
  const list = useMemo(() => searchCourses(q).filter((c) => (cat === 'All' || c.category === cat) && (level === 'All' || c.level === level) && (fee === 'All' || (fee === 'Free' ? c.price === 0 : c.price > 0))), [q, cat, level, fee])
  const clear = () => { setQ(''); setLevel('All'); setFee('All'); setSp({}) }
  const active = q || level !== 'All' || fee !== 'All' || cat !== 'All'
  return (<div>
    <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
      <div className="relative"><label htmlFor="cb-q" className="sr-only">Search courses</label><Search size={18} className="mut absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden /><input id="cb-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by topic, course or instructor" className="field !pl-10" autoComplete="off" /></div>
      <div><label htmlFor="cb-l" className="sr-only">Level</label><select id="cb-l" className="field" value={level} onChange={(e) => setLevel(e.target.value)}>{['All', 'Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l} value={l}>{l === 'All' ? 'All levels' : l}</option>)}</select></div>
      <div><label htmlFor="cb-f" className="sr-only">Fee</label><select id="cb-f" className="field" value={fee} onChange={(e) => setFee(e.target.value)}>{['All', 'Free', 'Paid'].map((l) => <option key={l} value={l}>{l === 'All' ? 'Free and paid' : l}</option>)}</select></div></div>
    <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Categories">{['All', ...categories].map((c) => <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setSp(c === 'All' ? {} : { cat: c })}>{c}</button>)}</div>
    <p role="status" aria-live="polite" className="mut mt-5 text-sm">{list.length} {list.length === 1 ? 'course' : 'courses'} found{active && <> · <button className="font-semibold text-[var(--brand)] underline" onClick={clear}>Clear filters</button></>}</p>
    {list.length ? <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <CourseCard key={c.id} c={c} level={2} />)}</div> : <div className="mt-4"><Empty icon={Search} title="No courses match" text="Try a different word or clear the filters." /></div>}
  </div>)
}
