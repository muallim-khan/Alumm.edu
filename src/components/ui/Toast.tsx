import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { CheckCircle2, Info, TriangleAlert } from 'lucide-react'
type Kind = 'ok' | 'info' | 'err'
const Ctx = createContext<(text: string, kind?: Kind) => void>(() => {})
export const useToast = () => useContext(Ctx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<{ id: number; text: string; kind: Kind }[]>([])
  const push = useCallback((text: string, kind: Kind = 'ok') => { const id = Date.now() + Math.random(); setList((l) => [...l.slice(-2), { id, text, kind }]); setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 4200) }, [])
  return (<Ctx.Provider value={push}>{children}
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 lg:inset-x-auto lg:right-6 lg:items-end lg:bottom-24">
      {list.map((t) => { const I = t.kind === 'ok' ? CheckCircle2 : t.kind === 'err' ? TriangleAlert : Info
        return <p key={t.id} className="pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-ink shadow-xl"><I size={20} className="shrink-0 text-primary" aria-hidden />{t.text}</p> })}
    </div></Ctx.Provider>)
}
