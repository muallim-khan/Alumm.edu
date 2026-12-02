import { get, set } from '../lib/storage'
export interface A11ySettings {
  dyslexia: boolean; lineHeight: number; letterSpacing: number; narrow: boolean; ruler: boolean; underline: boolean; calm: boolean
  keys: boolean; scan: boolean; scanSpeed: number; scanSpeak: boolean
  voiceConsent: boolean; speakConfirm: boolean; rate: number; voiceURI: string; captions: boolean
}
export const DEFAULTS: A11ySettings = { dyslexia: false, lineHeight: 0, letterSpacing: 0, narrow: false, ruler: false, underline: false, calm: false, keys: true, scan: false, scanSpeed: 2, scanSpeak: false, voiceConsent: false, speakConfirm: false, rate: 1, voiceURI: '', captions: true }
export const loadSettings = (): A11ySettings => ({ ...DEFAULTS, ...get<Partial<A11ySettings>>('a11y', {}) })
export const saveSettings = (s: A11ySettings) => set('a11y', s)
/** Reflects the settings as attributes on <html>; a11y.css does the rest. Nothing changes until a switch is turned on. */
export function applyToDocument(s: A11ySettings, focus: boolean) {
  const r = document.documentElement, on = (b: boolean) => (b ? 'on' : 'off')
  r.dataset.dys = on(s.dyslexia); r.dataset.narrow = on(s.narrow); r.dataset.ul = on(s.underline); r.dataset.calm = on(s.calm); r.dataset.focus = on(focus)
  r.dataset.lh = on(s.lineHeight > 0); r.dataset.ls = on(s.letterSpacing > 0)
  r.style.setProperty('--a11y-lh', String(s.lineHeight || 1.6)); r.style.setProperty('--a11y-ls', `${s.letterSpacing}em`)
}
