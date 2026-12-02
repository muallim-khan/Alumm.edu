import { Suspense, createContext, lazy, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Accessibility, Mic, MicOff, Square, X } from 'lucide-react'
import './a11y.css'
import { useAuth } from '../context/AuthContext'
import { usePrefs } from '../context/PrefsContext'
import { searchCourses } from '../services/courseService'
import { applyToDocument, loadSettings, saveSettings, type A11ySettings } from './settings'
import { jumpTTS, nudgeRate, pauseTTS, resumeTTS, setTTSOptions, speakOnce, splitSentences, startTTS, stopTTS, ttsState, useTTS } from './speech'
import { Listener, recognitionSupported, type VoiceState } from './voice'
import { routeFor } from './commands'
const Panels = lazy(() => import('./A11yPanels'))

export interface LessonActions { next?: () => void; prev?: () => void; complete?: () => void; read?: () => void }
interface Ctx { s: A11ySettings; update: (p: Partial<A11ySettings>) => void; focus: boolean; setFocus: (b: boolean) => void; openPanel: () => void; registerLesson: (a: LessonActions | null) => void; readPage: () => void }
const C = createContext<Ctx>(null as unknown as Ctx)
export const useA11y = () => useContext(C)
const visible = (el: HTMLElement) => { const r = el.getBoundingClientRect(), st = getComputedStyle(el); return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none' }
const labelOf = (el: HTMLElement) => (el.getAttribute('aria-label') || el.textContent || (el as HTMLInputElement).placeholder || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 80)
const SCAN = 'a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[role=tab],[role=switch]'

export function A11yProvider({ children }: { children: ReactNode }) {
  const nav = useNavigate(), loc = useLocation(), { user } = useAuth(), prefs = usePrefs(), tts = useTTS()
  const [s, setS] = useState(loadSettings), [focus, setFocus] = useState(false), [panel, setPanel] = useState(false), [help, setHelp] = useState(false)
  const [voice, setVoice] = useState<{ state: VoiceState; msg?: string; heard?: string }>({ state: 'idle' })
  const lesson = useRef<LessonActions | null>(null), listener = useRef<Listener | null>(null)
  const sRef = useRef(s), voiceRef = useRef(voice), userRef = useRef(user), runRef = useRef<(t: string) => void>(() => {})
  sRef.current = s; voiceRef.current = voice; userRef.current = user
  const update = useCallback((p: Partial<A11ySettings>) => setS((prev) => { const n = { ...prev, ...p }; saveSettings(n); return n }), [])
  useEffect(() => { applyToDocument(s, focus) }, [s, focus])
  useEffect(() => { setTTSOptions({ rate: s.rate, voiceURI: s.voiceURI }) }, [s.rate, s.voiceURI])
  useEffect(() => { stopTTS() }, [loc.pathname])

  const readPage = useCallback(() => { const t = (document.querySelector('main') as HTMLElement | null)?.innerText ?? ''; const sents = splitSentences(t).slice(0, 80); if (sents.length) startTTS(sents, document.title) }, [])
  const toggleRead = useCallback(() => { const st = ttsState().status; if (st === 'playing') pauseTTS(); else if (st === 'paused') resumeTTS(); else if (lesson.current?.read) lesson.current.read(); else readPage() }, [readPage])
  const startVoice = useCallback(() => {
    if (!recognitionSupported()) { setVoice({ state: 'error', msg: 'Voice control is not available in this browser. Try Chrome or Edge.' }); return }
    listener.current ??= new Listener((t) => runRef.current(t), (st, msg) => setVoice((v) => ({ ...v, state: st, msg: msg ?? v.msg })))
    listener.current.start()
  }, [])
  const stopVoice = useCallback(() => { listener.current?.stop() }, [])

  /* ---- spoken commands ---- */
  const clickByText = (label: string, say: (m: string) => void) => {
    const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(), want = norm(label)
    if (/(delete|remove|sign out|log out|logout|reset|suspend|unpublish|clear|ban)/.test(want)) return say('For safety, please use that button yourself.')
    let best: HTMLElement | null = null, top = 0
    for (const el of Array.from(document.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[role=tab],summary')).filter(visible)) {
      const name = norm(el.getAttribute('aria-label') || el.textContent || ''); if (!name) continue
      const sc = name === want ? 3 : name.startsWith(want) ? 2.5 : name.includes(want) ? 2 : want.includes(name) && name.length > 3 ? 1 : 0
      if (sc > top) { top = sc; best = el }
    }
    if (best && top >= 1) { best.click(); say(`Clicked ${label}`) } else say(`I could not find “${label}” on this page.`)
  }
  const runCommand = (raw: string) => {
    const t = raw.toLowerCase().replace(/[.,!?]/g, '').replace(/^((please|hey alumm|ok alumm|alumm|can you|could you) )+/, '').trim()
    setVoice((v) => ({ ...v, heard: raw }))
    if (ttsState().status === 'playing' && !/^(stop|pause|be quiet|quiet)/.test(t)) return // probably hearing our own voice
    const say = (m: string) => { setVoice((v) => ({ ...v, msg: m })); if (sRef.current.speakConfirm) speakOnce(m) }
    const go = (to: string, name: string) => { nav(to); say(`Opening ${name}`) }
    const onOff = /\b(off|disable|stop)\b/.test(t) ? false : true
    if (/^(stop listening|turn off voice|voice off|microphone off)/.test(t)) { stopVoice(); return }
    if (/^(help|what can i say|show commands|voice help)/.test(t)) { setHelp(true); return say('Showing commands') }
    if (/^(stop|stop reading|be quiet|quiet)$/.test(t)) { stopTTS(); return say('Stopped') }
    if (/^pause/.test(t)) { pauseTTS(); return say('Paused') }
    if (/^(resume|continue reading|play|keep reading)$/.test(t)) { resumeTTS(); return say('Resuming') }
    if (/^(faster|speed up)/.test(t)) { const r = nudgeRate(0.25); update({ rate: r }); return say(`Speed ${r}`) }
    if (/^(slower|slow down)/.test(t)) { const r = nudgeRate(-0.25); update({ rate: r }); return say(`Speed ${r}`) }
    if (/^(next sentence|skip)$/.test(t)) { jumpTTS(ttsState().index + 1); return }
    if (/^(previous sentence|say again|repeat)$/.test(t)) { jumpTTS(ttsState().index - 1); return }
    if (/\bread\b/.test(t) && /(lesson|page|this|aloud|screen|out)/.test(t)) { if (lesson.current?.read) lesson.current.read(); else readPage(); return say('Reading') }
    if (/(go to )?(the )?next lesson|continue to the next/.test(t)) return lesson.current?.next ? (lesson.current.next(), say('Next lesson')) : say('There is no next lesson to open right now.')
    if (/(go to )?(the )?(previous|last) lesson/.test(t)) return lesson.current?.prev ? (lesson.current.prev(), say('Previous lesson')) : say('There is no previous lesson.')
    if (/(mark|set).*(complete|completed|done|finished)|^complete (this )?lesson|^i have finished/.test(t)) return lesson.current?.complete ? (lesson.current.complete(), say('Marked as completed')) : say('Open a lesson first.')
    if (/dark mode/.test(t)) { prefs.setTheme('dark'); return say('Dark mode') }
    if (/light mode/.test(t)) { prefs.setTheme('light'); return say('Light mode') }
    if (/high contrast/.test(t)) { prefs.setTheme('contrast'); return say('High contrast') }
    if (/data saver/.test(t)) { prefs.setSaver(onOff); return say(`Data saver ${onOff ? 'on' : 'off'}`) }
    if (/(bigger|larger) text|text bigger|zoom in/.test(t)) { prefs.setSize(Math.min(20, prefs.size + 2)); return say('Bigger text') }
    if (/smaller text|text smaller|zoom out/.test(t)) { prefs.setSize(Math.max(16, prefs.size - 2)); return say('Smaller text') }
    if (/focus mode/.test(t)) { setFocus(onOff); return say(`Focus mode ${onOff ? 'on' : 'off'}`) }
    if (/dyslexia/.test(t)) { update({ dyslexia: onOff }); return say(`Dyslexia friendly text ${onOff ? 'on' : 'off'}`) }
    if (/ruler/.test(t)) { update({ ruler: onOff }); return say(`Reading ruler ${onOff ? 'on' : 'off'}`) }
    if (/scanning/.test(t)) { update({ scan: onOff }); return say(`Switch scanning ${onOff ? 'on' : 'off'}`) }
    if (/accessibility/.test(t)) { setPanel(true); return say('Accessibility options') }
    if (/^scroll (down|up|to the top|to top|top|to the bottom|bottom)/.test(t)) { const d = /down/.test(t) ? 1 : /up/.test(t) ? -1 : 0; if (d) window.scrollBy({ top: d * window.innerHeight * 0.8 }); else window.scrollTo({ top: /bottom/.test(t) ? document.body.scrollHeight : 0 }); return }
    if (/^(go )?back$/.test(t)) { nav(-1); return say('Going back') }
    let m = t.match(/^(?:open|show|go to|take me to|navigate to|visit)\s+(?:the )?(.+)$/)
    if (m) {
      const r = routeFor(m[1], userRef.current?.role); if (r) return go(r.to, r.name)
      const c = searchCourses(m[1].replace(/^my /, '').replace(/ course$/, ''))[0]; if (c && m[1].length > 2) { nav(`/courses/${c.id}`); return say(`Opening ${c.title}`) }
      return clickByText(m[1], say)
    }
    m = t.match(/^(?:click|press|tap|select|choose|activate)\s+(.+)$/); if (m) return clickByText(m[1], say)
    const r = routeFor(t, userRef.current?.role); if (r && t.split(' ').length <= 3) return go(r.to, r.name)
    say(`Sorry, I did not understand “${raw}”. Say “what can I say” for help.`)
  }
  runRef.current = runCommand

  /* ---- keyboard shortcuts (always with Alt + Shift, so they never clash with typing) ---- */
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focus) { setFocus(false); return }
      if (!sRef.current.keys || !e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey) return
      const map: Record<string, () => void> = {
        KeyA: () => setPanel(true), KeyR: toggleRead, KeyF: () => setFocus((f) => !f), KeyM: () => update({ scan: !sRef.current.scan }), Slash: () => setHelp(true),
        KeyV: () => (voiceRef.current.state === 'listening' ? stopVoice() : sRef.current.voiceConsent ? startVoice() : setPanel(true)),
        KeyN: () => lesson.current?.next?.(), KeyP: () => lesson.current?.prev?.(), KeyC: () => lesson.current?.complete?.(),
        KeyS: () => (document.querySelector('input[type=search]') as HTMLElement | null)?.focus(),
        KeyH: () => nav(userRef.current ? routeFor('dashboard', userRef.current.role)!.to : '/'),
      }
      const f = map[e.code]; if (f) { e.preventDefault(); f() }
    }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [focus, toggleRead, startVoice, stopVoice, update, nav])

  /* ---- switch scanning: highlights each control in turn; Space or Enter selects ---- */
  useEffect(() => {
    if (!s.scan) return
    let cur: HTMLElement | null = null, paused = false
    const targets = () => { const scope = (document.querySelector('[role=dialog][aria-modal=true]') as HTMLElement | null) ?? document.body; return Array.from(scope.querySelectorAll<HTMLElement>(SCAN)).filter(visible) }
    const mark = (el: HTMLElement | null) => { document.querySelectorAll('.a11y-scan-target').forEach((n) => n.classList.remove('a11y-scan-target')); cur = el; if (el) { el.classList.add('a11y-scan-target'); el.scrollIntoView({ block: 'center' }); if (sRef.current.scanSpeak) speakOnce(labelOf(el)) } }
    const step = (d: 1 | -1) => { const list = targets(); if (!list.length) return; const i = cur ? list.indexOf(cur) : -1; mark(list[i === -1 ? (d === 1 ? 0 : list.length - 1) : (i + d + list.length) % list.length]) }
    const timer = window.setInterval(() => { if (!paused) step(1) }, s.scanSpeed * 1000)
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLInputElement, typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) && !['checkbox', 'radio', 'button', 'submit'].includes(t.type)
      if (e.key === 'Escape') { if (typing) { t.blur(); paused = false } else paused = !paused; return }
      if (typing || e.altKey || e.ctrlKey || e.metaKey) return
      if ((e.key === ' ' || e.key === 'Enter') && cur) {
        e.preventDefault(); const el = cur
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) && !['checkbox', 'radio', 'button', 'submit'].includes((el as HTMLInputElement).type)) { el.focus(); paused = true } else el.click()
        window.setTimeout(() => { if (cur && !document.contains(cur)) cur = null }, 80)
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); step(1) } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); step(-1) }
    }
    window.addEventListener('keydown', key, true)
    return () => { clearInterval(timer); window.removeEventListener('keydown', key, true); mark(null) }
  }, [s.scan, s.scanSpeed, loc.pathname])

  /* ---- reading ruler follows the pointer or finger ---- */
  useEffect(() => {
    if (!s.ruler) return
    const mv = (y: number) => document.documentElement.style.setProperty('--ry', `${y}px`)
    const pm = (e: PointerEvent) => mv(e.clientY), tm = (e: TouchEvent) => mv(e.touches[0].clientY)
    window.addEventListener('pointermove', pm); window.addEventListener('touchmove', tm, { passive: true }); return () => { window.removeEventListener('pointermove', pm); window.removeEventListener('touchmove', tm) }
  }, [s.ruler])

  const ctx = useMemo<Ctx>(() => ({ s, update, focus, setFocus, openPanel: () => setPanel(true), registerLesson: (a) => { lesson.current = a }, readPage }), [s, update, focus, readPage])
  const listening = voice.state === 'listening', reading = tts.status !== 'idle'
  return (
    <C.Provider value={ctx}>{children}
      <div className="ih" data-theme={prefs.theme} data-a11y-keep style={{ minHeight: 0, background: 'transparent' }}>
        {s.ruler && <div id="a11y-ruler" aria-hidden />}
        {focus && <button data-a11y-keep onClick={() => setFocus(false)} className="btn btn-p fixed right-3 top-3 z-[60] !min-h-10 shadow-lg"><X size={16} aria-hidden />Exit focus mode</button>}
        <button data-a11y-keep onClick={() => setPanel(true)} aria-label="Accessibility options (Alt+Shift+A)" title="Accessibility options" className="btn btn-g fixed bottom-20 left-4 z-40 !h-12 w-12 !rounded-full !px-0 shadow-lg lg:bottom-6"><Accessibility size={22} aria-hidden /></button>
        {(listening || reading || s.scan || voice.state === 'error') && (
          <div data-a11y-keep className="fixed bottom-36 left-4 z-40 flex max-w-[min(20rem,calc(100vw-2rem))] flex-col gap-2 lg:bottom-20" aria-live="polite">
            {listening && <p className="card flex items-center gap-2 p-3 text-sm"><Mic size={16} className="shrink-0 text-[var(--brand)]" aria-hidden /><span className="min-w-0 flex-1">Listening{voice.heard ? <>: <span className="mut">“{voice.heard}”</span></> : '…'}{voice.msg && <span className="block font-medium">{voice.msg}</span>}</span><button onClick={stopVoice} aria-label="Stop listening" className="btn btn-g !min-h-9 w-9 !px-0"><MicOff size={15} /></button></p>}
            {voice.state === 'error' && <p role="alert" className="card err p-3 text-sm">{voice.msg}</p>}
            {reading && <p className="card flex items-center gap-2 p-3 text-sm"><span className="flex-1">{tts.status === 'paused' ? 'Paused' : 'Reading aloud'}…</span><button onClick={stopTTS} aria-label="Stop reading" className="btn btn-g !min-h-9 w-9 !px-0"><Square size={15} /></button></p>}
            {s.scan && <p className="card p-3 text-sm">Switch scanning on · <strong>Space</strong> selects · <strong>Esc</strong> pauses · arrows step</p>}
          </div>)}
        {(panel || help) && <Suspense fallback={null}><Panels panel={panel} help={help} setPanel={setPanel} setHelp={setHelp} s={s} update={update} focus={focus} setFocus={setFocus} voice={voice} listening={listening} startVoice={startVoice} stopVoice={stopVoice} readPage={readPage} /></Suspense>}
      </div>
    </C.Provider>)
}
