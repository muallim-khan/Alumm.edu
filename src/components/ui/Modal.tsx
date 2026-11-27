import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
export default function Modal({ title, onClose, children, wide, hideTitle }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean; hideTitle?: boolean }) {
  const panel = useRef<HTMLDivElement>(null), closeBtn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    closeBtn.current?.focus(); document.body.style.overflow = 'hidden'
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab') return
      const f = panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input,select,textarea'); if (!f?.length) return
      const a = f[0], b = f[f.length - 1]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus() } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ''; prev?.focus({ preventScroll: true }) }
  }, [])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <button aria-label="Close dialog" tabIndex={-1} className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div ref={panel} role="dialog" aria-modal="true" aria-label={title} className={`card pop relative max-h-[92vh] w-full overflow-y-auto rounded-b-none p-6 sm:rounded-b-2xl sm:p-8 ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <button ref={closeBtn} onClick={onClose} aria-label="Close" className="btn btn-g absolute right-4 top-4 !min-h-10 w-10 !px-0"><X size={18} /></button>
        {!hideTitle && <h2 className="pr-12 text-xl font-bold">{title}</h2>}
        {children}
      </div></div>)
}
