import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CloudDownload, Trash2, Wifi, WifiOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useVersion } from '../../lib/storage'
import { useOnline } from '../../lib/designSystem'
import { useToast } from '../../components/ui/Toast'
import Modal from '../../components/ui/Modal'
import { offlineList, removeOffline, type OfflineItem } from '../../services/progressService'
import { Empty, PageHead } from '../../components/ui/bits'
export default function Offline() {
  const { user } = useAuth(); useVersion(); const online = useOnline(); const toast = useToast(); const [read, setRead] = useState<OfflineItem | null>(null)
  const list = offlineList(user!.id)
  return (<div><PageHead title="Offline Library" sub="Text lessons you saved on this device. They open without a connection." />
    <p role="status" className="tag mb-5">{online ? <><Wifi size={14} aria-hidden />You are online</> : <><WifiOff size={14} aria-hidden />You are offline. Saved lessons are still available.</>}</p>
    {list.length ? <ul className="grid gap-4 md:grid-cols-2">{list.map((i) => <li key={i.lessonId} className="card p-5"><p className="mut text-sm">{i.courseTitle}</p><h2 className="mt-1 text-lg font-bold">{i.title}</h2><p className="mut mt-1 text-sm">{i.minutes} min read · Saved {new Date(i.savedAt).toLocaleDateString('en-NG')}</p>
      <div className="mt-4 flex gap-2"><button className="btn btn-p flex-1" onClick={() => setRead(i)}>Read offline</button><button className="btn btn-g" aria-label={`Remove ${i.title} from offline library`} onClick={() => { removeOffline(user!.id, i.lessonId); toast('Removed from your offline library.', 'info') }}><Trash2 size={18} aria-hidden /></button></div></li>)}</ul>
      : <Empty icon={CloudDownload} title="Nothing saved yet" text="Open a lesson and choose Save for offline. Only lesson text is saved, not video." to="/dashboard/learning" cta="Go to my courses" />}
    <p className="mut mt-6 text-sm">Saved items are stored in this browser only. They are not synced to other devices.</p>
    {read && <Modal title={read.title} onClose={() => setRead(null)} wide><p className="mut mt-1 text-sm">{read.courseTitle} · {read.minutes} min</p><p className="mt-4 text-lg leading-relaxed">{read.summary}</p><h3 className="mt-5 font-bold">Key ideas</h3><ul className="mt-2 list-inside list-disc space-y-1">{read.points.map((p) => <li key={p}>{p}</li>)}</ul><Link to={`/learn/${read.courseId}/${read.lessonId}`} className="btn btn-g mt-6">Open in course</Link></Modal>}</div>)
}
