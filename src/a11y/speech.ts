import { useEffect, useState, useSyncExternalStore } from 'react'
export type TTSStatus = 'idle' | 'playing' | 'paused'
interface TTSState { status: TTSStatus; index: number; sentences: string[]; label: string }
let state: TTSState = { status: 'idle', index: 0, sentences: [], label: '' }
const subs = new Set<() => void>()
const emit = () => { state = { ...state }; subs.forEach((f) => f()) }
let opts = { rate: 1, voiceURI: '' }, seq = 0
export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
export const ttsState = () => state
export const setTTSOptions = (o: Partial<typeof opts>) => { opts = { ...opts, ...o } }
export const splitSentences = (text: string) => (text.replace(/\s+/g, ' ').match(/[^.!?…]+[.!?…]*["”')\]]*|[^.!?…]+$/g) ?? []).map((s) => s.trim()).filter((s) => s.length > 1)
function pickVoice() {
  const vs = window.speechSynthesis.getVoices()
  return vs.find((v) => v.voiceURI === opts.voiceURI) ?? vs.find((v) => /^en[-_]NG/i.test(v.lang)) ?? vs.find((v) => /^en/i.test(v.lang))
}
function say(i: number) {
  if (!ttsSupported()) return
  window.speechSynthesis.cancel(); const tok = ++seq
  state.index = i; state.status = 'playing'; emit()
  const u = new SpeechSynthesisUtterance(state.sentences[i]), v = pickVoice()
  if (v) { u.voice = v; u.lang = v.lang }
  u.rate = opts.rate
  u.onend = () => { if (tok !== seq || state.status !== 'playing') return; if (i + 1 < state.sentences.length) say(i + 1); else stopTTS() }
  u.onerror = (e) => { if (tok !== seq) return; if (e.error !== 'canceled' && e.error !== 'interrupted') stopTTS() }
  window.speechSynthesis.speak(u)
}
export function startTTS(sentences: string[], label = '') { if (!sentences.length) return; state = { ...state, sentences, label, index: 0 }; say(0) }
export const pauseTTS = () => { if (state.status === 'playing') { window.speechSynthesis.pause(); state.status = 'paused'; emit() } }
export const resumeTTS = () => { if (state.status === 'paused') { window.speechSynthesis.resume(); state.status = 'playing'; emit() } }
export function stopTTS() { seq++; if (ttsSupported()) window.speechSynthesis.cancel(); state.status = 'idle'; emit() }
export const jumpTTS = (i: number) => { if (state.sentences.length) say(Math.max(0, Math.min(state.sentences.length - 1, i))) }
export const nudgeRate = (d: number) => { opts.rate = Math.max(0.5, Math.min(2, Math.round((opts.rate + d) * 4) / 4)); if (state.status === 'playing') say(state.index); return opts.rate }
/** One short spoken message (confirmations, scanning labels). Never interrupts a reading in progress. */
export function speakOnce(text: string) {
  if (!ttsSupported() || state.status !== 'idle') return
  window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text), v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang } u.rate = opts.rate; window.speechSynthesis.speak(u)
}
export const useTTS = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => state, () => state)
export function useVoices() {
  const [v, setV] = useState<SpeechSynthesisVoice[]>([])
  useEffect(() => { if (!ttsSupported()) return; const load = () => setV(window.speechSynthesis.getVoices()); load(); window.speechSynthesis.addEventListener?.('voiceschanged', load); return () => window.speechSynthesis.removeEventListener?.('voiceschanged', load) }, [])
  return v
}
