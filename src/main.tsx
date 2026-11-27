import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { migrateLegacy } from './lib/storage'
import { PrefsProvider } from './context/PrefsContext'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/ui/Toast'
import App from './App'
import './index.css'
migrateLegacy()
createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><PrefsProvider><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></PrefsProvider></BrowserRouter></StrictMode>)
