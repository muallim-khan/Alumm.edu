import { useSyncExternalStore } from 'react'
const NS = 'alumm:'
let version = 0
const subs = new Set<() => void>()
export const emit = () => { version++; subs.forEach((f) => f()) }
/** Re-renders a component whenever any saved learner data changes. */
export const useVersion = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => version, () => version)
export function get<T>(k: string, d: T): T { try { const v = localStorage.getItem(NS + k); return v ? (JSON.parse(v) as T) : d } catch { return d } }
export function set(k: string, v: unknown) { try { localStorage.setItem(NS + k, JSON.stringify(v)); emit() } catch { /* storage full or blocked */ } }
export function del(k: string) { try { localStorage.removeItem(NS + k); emit() } catch { /* ignore */ } }
/** Copies data saved under the old Ilimi/Alumm key names into the current alumm: namespace. Runs once. */
export function migrateLegacy() {
  try {
    if (localStorage.getItem(NS + 'migrated')) return
    for (const k of Object.keys(localStorage)) {
      const m = /^(ilimi|Alumm):(.*)$/.exec(k); if (!m || m[2] === 'enrolments') continue
      let nk = NS + m[2], val = localStorage.getItem(k) as string
      if (m[2] === 'home-theme') { nk = NS + 'theme'; val = JSON.stringify(val.replace(/"/g, '')) }
      if (localStorage.getItem(nk) === null) localStorage.setItem(nk, val)
    }
    localStorage.setItem(NS + 'migrated', '1')
  } catch { /* ignore */ }
}
export const dayKey = (t: number | Date) => new Date(t).toLocaleDateString('en-CA')
