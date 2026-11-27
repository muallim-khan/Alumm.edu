import { lazy, Suspense, useEffect, useState } from 'react'
const Chatbot = lazy(() => import('./Chatbot'))
/** Loads the chat assistant only after the page is idle, so it never delays the first screen. */
export default function LazyChatbot() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const go = () => setReady(true)
    if (typeof window.requestIdleCallback === 'function') { const id = window.requestIdleCallback(go, { timeout: 3000 }); return () => window.cancelIdleCallback(id) }
    const t = window.setTimeout(go, 2000); return () => clearTimeout(t)
  }, [])
  return ready ? <Suspense fallback={null}><Chatbot /></Suspense> : null
}
