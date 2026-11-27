import { get, set } from '../lib/storage'
import type { Level } from '../types'
export const GOALS = [['career', 'Get a job or improve my career', 'get a job or improve your career'], ['skill', 'Learn a new skill', 'learn a new skill'], ['business', 'Start or grow a business', 'start or grow a business'], ['academic', 'Improve my academic knowledge', 'improve your academic knowledge'], ['projects', 'Build practical projects', 'build practical projects'], ['personal', 'Personal development', 'grow personally']] as const
export const INTERESTS = [['software', 'Software Development'], ['data', 'Data Science and AI'], ['security', 'Cybersecurity'], ['business', 'Business and Entrepreneurship'], ['engineering', 'Engineering and Embedded Systems'], ['digital', 'Digital Skills and Marketing']] as const
export const LEVELS: readonly [Level, string, string][] = [['Beginner', 'Complete beginner', 'I am just starting out'], ['Intermediate', 'Intermediate', 'I know the basics and want to go further'], ['Advanced', 'Advanced', 'I am experienced and want depth']]
export const HOURS = [['h1', '1–3 hours per week', 3], ['h2', '4–6 hours per week', 6], ['h3', '7–10 hours per week', 10], ['h4', 'More than 10 hours per week', 20]] as const
export const BUDGETS = [['free', 'Free courses only', 'Only courses with no fee'], ['affordable', 'Affordable courses', 'Up to ₦15,000'], ['any', 'Any available course', 'Price is not a limit']] as const
export interface Prefs { status: 'new' | 'done' | 'skipped'; goal?: string; interests: string[]; level?: Level; hours?: string; budget?: string; updatedAt?: number }
const EMPTY: Prefs = { status: 'new', interests: [] }
export const getPrefs = (u: string) => get<Prefs>(`prefs:${u}`, EMPTY)
export const needsOnboarding = (u: string) => getPrefs(u).status === 'new'
export const savePrefs = (u: string, p: Omit<Prefs, 'status' | 'updatedAt'>) => set(`prefs:${u}`, { ...p, status: 'done', updatedAt: Date.now() } satisfies Prefs)
export const skipOnboarding = (u: string) => { const p = getPrefs(u); if (p.status === 'new') set(`prefs:${u}`, { ...p, status: 'skipped', updatedAt: Date.now() }) }
export const hoursMax = (id?: string) => HOURS.find((h) => h[0] === id)?.[2] ?? 99
export const labelOf = (list: readonly (readonly [string, string, ...unknown[]])[], id?: string) => list.find((x) => x[0] === id)?.[1] ?? ''
