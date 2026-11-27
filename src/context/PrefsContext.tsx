import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { get, set } from '../lib/storage'
export type Theme = 'light' | 'dark' | 'contrast'
interface Prefs { theme: Theme; setTheme: (t: Theme) => void; size: number; setSize: (n: number) => void; saver: boolean; setSaver: (b: boolean) => void }
const Ctx = createContext<Prefs>(null as unknown as Prefs)
export function PrefsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => get<Theme>('theme', 'light'))
  const [size, setSize] = useState<number>(() => get('size', 16))
  const [saver, setSaver] = useState<boolean>(() => {
    const saved = get<boolean | null>('saver', null)
    if (saved !== null) return saved
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection // first visit on a slow link: start in Data Saver
    return !!c && (!!c.saveData || /(^|-)2g$/.test(c.effectiveType ?? ''))
  })
  useEffect(() => { const r = document.documentElement; r.dataset.theme = theme; r.dataset.saver = saver ? 'on' : 'off'; r.style.fontSize = size + 'px'; set('theme', theme); set('size', size); set('saver', saver) }, [theme, size, saver])
  return <Ctx.Provider value={{ theme, setTheme, size, setSize, saver, setSaver }}>{children}</Ctx.Provider>
}
export const usePrefs = () => useContext(Ctx)
