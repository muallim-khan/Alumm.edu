import type { ReactNode } from 'react'
import { Mic, MicOff } from 'lucide-react'
import Modal from '../components/ui/Modal'
import { DEFAULTS, type A11ySettings } from './settings'
import { stopTTS, ttsSupported, useVoices } from './speech'
import { recognitionSupported, type VoiceState } from './voice'
import { SHORTCUTS, VOICE } from './commands'
function Toggle({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (b: boolean) => void }) {
  return <label htmlFor={id} className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-[var(--bg2)]"><input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--brand)]" /><span><span className="block font-medium">{label}</span>{hint && <span className="mut block text-sm">{hint}</span>}</span></label>
}
const Sec = ({ title, children }: { title: string; children: ReactNode }) => <section className="mt-6 border-t border-[var(--line)] pt-5 first:mt-4 first:border-0 first:pt-0"><h3 className="text-lg font-bold">{title}</h3><div className="mt-2 space-y-1">{children}</div></section>


interface Props { panel: boolean; help: boolean; setPanel: (b: boolean) => void; setHelp: (b: boolean) => void; s: A11ySettings; update: (p: Partial<A11ySettings>) => void; focus: boolean; setFocus: (b: boolean) => void; voice: { state: VoiceState; msg?: string; heard?: string }; listening: boolean; startVoice: () => void; stopVoice: () => void; readPage: () => void }
/** The accessibility options window and the shortcuts/voice-commands help. Loaded only when opened. */
export default function Panels({ panel, help, setPanel, setHelp, s, update, focus, setFocus, voice, listening, startVoice, stopVoice, readPage }: Props) {
  const voices = useVoices(), sel = 'field'
  return (<>
        {panel && (
          <Modal title="Accessibility options" wide onClose={() => setPanel(false)}>
            <p className="mut mt-1 text-sm">Everything here is off until you turn it on. Your choices are saved on this device.</p>
            <Sec title="Listen aloud">
              {ttsSupported() ? <>
                <div className="flex flex-wrap gap-2"><button className="btn btn-p !min-h-10" onClick={() => { setPanel(false); setTimeout(readPage, 50) }}>Read this page aloud</button><button className="btn btn-g !min-h-10" onClick={stopTTS}>Stop</button></div>
                <label htmlFor="a-rate" className="mt-3 block font-medium">Reading speed: {s.rate}×</label><input id="a-rate" type="range" min={0.5} max={2} step={0.25} value={s.rate} onChange={(e) => update({ rate: Number(e.target.value) })} className="w-full accent-[var(--brand)]" />
                <label htmlFor="a-voice" className="mt-3 block font-medium">Voice</label><select id="a-voice" className={sel} value={s.voiceURI} onChange={(e) => update({ voiceURI: e.target.value })}><option value="">Automatic (English)</option>{voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}</select>
                <p className="mut text-sm">Voices come from your device. If no Hausa voice is installed, English is used.</p>
                <Toggle id="a-cap" label="Show captions while reading" hint="Large on-screen text of the sentence being read." checked={s.captions} onChange={(b) => update({ captions: b })} />
                <Toggle id="a-conf" label="Speak confirmations" hint="Say aloud what voice commands did." checked={s.speakConfirm} onChange={(b) => update({ speakConfirm: b })} /></>
                : <p className="mut">Reading aloud is not available in this browser.</p>}
            </Sec>
            <Sec title="Voice control">
              {!recognitionSupported() ? <p className="mut">Voice control works in Chrome, Edge and Safari. It is not available in this browser, but reading aloud, shortcuts and switch scanning still work.</p> : !s.voiceConsent ? <>
                <p className="rounded-xl bg-[var(--bg2)] p-3 text-sm">To understand your voice, your browser may send the audio to its own speech service. Alumm does not record or store it. Voice control stays off until you turn it on, and the microphone indicator shows whenever it is listening.</p>
                <button className="btn btn-p mt-2 !min-h-10" onClick={() => { update({ voiceConsent: true }); startVoice() }}><Mic size={16} aria-hidden />I understand, turn on voice control</button></> : <>
                <div className="flex flex-wrap gap-2">{listening ? <button className="btn btn-p !min-h-10" onClick={stopVoice}><MicOff size={16} aria-hidden />Stop listening</button> : <button className="btn btn-p !min-h-10" onClick={startVoice}><Mic size={16} aria-hidden />Start listening</button>}<button className="btn btn-g !min-h-10" onClick={() => { setPanel(false); setHelp(true) }}>See what I can say</button></div>
                {voice.state === 'error' && <p role="alert" className="err text-sm">{voice.msg}</p>}
                <p className="mut text-sm">Try: “go to courses”, “read this lesson”, “next lesson”, “click enrol now”. Needs an internet connection in most browsers.</p></>}
            </Sec>
            <Sec title="Reading">
              <Toggle id="a-dys" label="Dyslexia-friendly text" hint="Wider letter and word spacing and a clearer font." checked={s.dyslexia} onChange={(b) => update({ dyslexia: b })} />
              <label htmlFor="a-lh" className="block pt-1 font-medium">Line spacing</label><select id="a-lh" className={sel} value={s.lineHeight} onChange={(e) => update({ lineHeight: Number(e.target.value) })}><option value={0}>Default</option><option value={1.9}>Wide</option><option value={2.3}>Extra wide</option></select>
              <label htmlFor="a-ls" className="block pt-2 font-medium">Letter spacing</label><select id="a-ls" className={sel} value={s.letterSpacing} onChange={(e) => update({ letterSpacing: Number(e.target.value) })}><option value={0}>Default</option><option value={0.05}>Wide</option><option value={0.1}>Extra wide</option></select>
              <Toggle id="a-nar" label="Narrow reading column" hint="Shorter lines in lessons." checked={s.narrow} onChange={(b) => update({ narrow: b })} />
              <Toggle id="a-rul" label="Reading ruler" hint="Dims everything except the line you point at." checked={s.ruler} onChange={(b) => update({ ruler: b })} />
              <Toggle id="a-ul" label="Underline links" checked={s.underline} onChange={(b) => update({ underline: b })} />
              <Toggle id="a-calm" label="Calm motion" hint="Stops all animations and transitions." checked={s.calm} onChange={(b) => update({ calm: b })} />
              <Toggle id="a-foc" label="Focus mode" hint="Hides menus and extras so only the content stays. Press Esc to leave." checked={focus} onChange={(b) => { setFocus(b); if (b) setPanel(false) }} />
            </Sec>
            <Sec title="Keyboard and switch access">
              <Toggle id="a-keys" label="Keyboard shortcuts" hint="Alt + Shift + a letter. Press Alt + Shift + / for the list." checked={s.keys} onChange={(b) => update({ keys: b })} />
              <Toggle id="a-scan" label="Switch scanning" hint="Highlights each button and link in turn. Press Space or Enter to select, Esc to pause." checked={s.scan} onChange={(b) => update({ scan: b })} />
              {s.scan && <><label htmlFor="a-ss" className="block pt-1 font-medium">Scanning speed</label><select id="a-ss" className={sel} value={s.scanSpeed} onChange={(e) => update({ scanSpeed: Number(e.target.value) })}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'second' : 'seconds'} per item</option>)}</select><Toggle id="a-sp" label="Say each item aloud" checked={s.scanSpeak} onChange={(b) => update({ scanSpeak: b })} /></>}
              <button className="btn btn-g mt-2 !min-h-10" onClick={() => { setPanel(false); setHelp(true) }}>Show shortcuts and voice commands</button>
            </Sec>
            <div className="mt-6 flex gap-3 border-t border-[var(--line)] pt-5"><button className="btn btn-g" onClick={() => { update({ ...DEFAULTS, voiceConsent: s.voiceConsent }); setFocus(false); stopTTS() }}>Reset all options</button><button className="btn btn-p" onClick={() => setPanel(false)}>Done</button></div>
          </Modal>)}
        {help && (
          <Modal title="Shortcuts and voice commands" wide onClose={() => setHelp(false)}>
            <h3 className="mt-4 font-bold">Keyboard shortcuts</h3>
            <dl className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">{SHORTCUTS.map(([k, d]) => <div key={k} className="flex justify-between gap-3 border-b border-[var(--line)] py-1.5 text-sm"><dt className="font-mono font-semibold">{k}</dt><dd className="mut text-right">{d}</dd></div>)}</dl>
            <h3 className="mt-6 font-bold">Voice commands</h3>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">{VOICE.map(([g, items]) => <div key={g}><p className="text-sm font-semibold">{g}</p><ul className="mut mt-1 space-y-0.5 text-sm">{items.map((i) => <li key={i}>{i}</li>)}</ul></div>)}</div>
          </Modal>)}
  </>)
}
