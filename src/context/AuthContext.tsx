import { createContext, useContext, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import * as svc from '../services/authService'
import type { Role, User } from '../services/authService'
interface Auth { user: User | null; signIn: (i: { email: string; password: string; remember: boolean }) => Promise<User>; signUp: (i: { name: string; email: string; password: string; role: Role }) => Promise<User>; signOut: () => void; updateName: (n: string) => void; signInWithProvider: (p: 'google' | 'apple' | 'github') => Promise<User> }
const Ctx = createContext<Auth>(null as unknown as Auth)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => svc.getSession())
  const value: Auth = {
    user,
    signIn: async (i) => { const u = await svc.signIn(i); setUser(u); return u },
    signUp: async (i) => { const u = await svc.signUp(i); setUser(u); return u },
    signOut: () => { svc.signOut(); setUser(null) },
    signInWithProvider: async (p) => { const u = await svc.signInWithProvider(p); setUser(u); return u },
    updateName: (n) => { if (user) { const u = svc.updateProfile(user.id, n); if (u) setUser(u) } },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)
export function RequireAuth({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user } = useAuth(); const loc = useLocation()
  if (!user) return <Navigate to="/signin" replace state={{ from: loc.pathname }} />
  if (roles && !roles.includes(user.role)) return <Navigate to={svc.homeFor(user.role)} replace />
  return <>{children}</>
}
