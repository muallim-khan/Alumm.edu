import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Send, X } from 'lucide-react'
import { reply, type Link as L } from '../lib/chatbot'
import { useAuth } from '../context/AuthContext'
type M = { from: 'bot' | 'me'; text: string; links?: L[] }
const quick = ['Recommend a course', 'Which courses are free?', 'How do I enrol?', 'My progress', 'Offline learning', 'Certificates']
export default function Chatbot() {
  const { user } = useAuth(); const uid = user?.role === 'student' ? user.id : undefined
  const [open, setOpen] = useState(false); const [t, setT] = useState('')
  const [msgs, setMsgs] = useState<M[]>([{ from: 'bot', text: 'Hi, I am the Alumm guide. I answer from the course catalogue and your saved preferences. I am a local, rule-based helper, not a generative AI service.' }])
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs, open])
  const send = (text: string) => { if (!text.trim()) return; const r = reply(text, uid); setMsgs((m) => [...m, { from: 'me', text }, { from: 'bot', ...r }]); setT('') }
  return (<>
    {open && (
      <div role="dialog" aria-label="Alumm guide chat" className="card pop fixed bottom-36 right-4 z-40 flex h-[28rem] w-[calc(100vw-2rem)] max-w-sm flex-col !rounded-2xl shadow-2xl md:bottom-24">
        <div className="flex items-center justify-between rounded-t-2xl bg-[var(--brand)] px-4 py-3 text-[var(--on-brand)]"><p className="font-bold">Alumm guide</p><button onClick={() => setOpen(false)} aria-label="Close chat" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"><X size={18} /></button></div>
        <div className="flex-1 space-y-2 overflow-y-auto p-3" aria-live="polite">{msgs.map((m, i) => <div key={i} className={m.from === 'me' ? 'text-right' : ''}><p className={`inline-block max-w-[88%] whitespace-pre-line rounded-xl px-3 py-2 text-left ${m.from === 'me' ? 'bg-[var(--brand)] text-[var(--on-brand)]' : 'bg-[var(--bg2)]'}`}>{m.text}</p>
          {m.links && <div className="mt-1.5 flex flex-wrap gap-1.5">{m.links.map((l) => <Link key={l.to + l.label} to={l.to} onClick={() => setOpen(false)} className="btn btn-g !min-h-9 !px-3 text-sm">{l.label}</Link>)}</div>}</div>)}<div ref={end} /></div>
        <div className="flex gap-2 overflow-x-auto px-3 pb-2">{quick.map((s) => <button key={s} onClick={() => send(s)} className="chip shrink-0 !min-h-9 text-xs">{s}</button>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); send(t) }} className="flex gap-2 border-t border-[var(--line)] p-3"><input aria-label="Your message" value={t} onChange={(e) => setT(e.target.value)} placeholder="Ask about a course" className="field !min-h-11 flex-1" /><button className="btn btn-p w-11 !px-0" aria-label="Send"><Send size={18} /></button></form>
      </div>)}
    <button onClick={() => setOpen(!open)} aria-expanded={open} className="btn btn-p fixed bottom-20 right-4 z-40 !h-14 !rounded-full px-5 shadow-lg md:bottom-6"><MessageCircle size={20} aria-hidden />Ask</button>
  </>)
}
