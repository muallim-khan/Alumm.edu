type SR = any
export const recognitionSupported = () => typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
export type VoiceState = 'idle' | 'listening' | 'error'
/** Thin wrapper over the browser's speech recognition. It restarts itself after silence and never starts without a user action. */
export class Listener {
  private rec: SR = null; private active = false
  constructor(private onText: (t: string) => void, private onState: (s: VoiceState, msg?: string) => void, private lang = 'en-NG') {}
  start() {
    const C = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition; if (!C) { this.onState('error', 'Voice control is not available in this browser.'); return }
    const r: SR = new C(); this.rec = r; r.lang = this.lang; r.continuous = true; r.interimResults = false; r.maxAlternatives = 1
    r.onresult = (e: any) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) { const t = String(e.results[i][0].transcript).trim(); if (t) this.onText(t) } }
    r.onerror = (e: any) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { this.active = false; this.onState('error', 'The microphone was blocked. Allow it in your browser settings.') }
      else if (e.error === 'network') { this.active = false; this.onState('error', 'Voice control needs an internet connection in this browser.') }
    }
    r.onend = () => { if (this.active) { try { r.start() } catch { /* already starting */ } } else this.onState('idle') }
    this.active = true; try { r.start(); this.onState('listening') } catch { this.active = false; this.onState('error', 'Could not start the microphone.') }
  }
  stop() { this.active = false; try { this.rec?.stop() } catch { /* ignore */ } this.onState('idle') }
}
