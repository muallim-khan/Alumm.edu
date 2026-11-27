import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { RequireAuth, useAuth } from './context/AuthContext'
import { useVersion } from './lib/storage'
import { needsOnboarding } from './services/onboardingService'
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'))
import PublicShell from './components/shell/PublicShell'
import DashboardShell from './components/shell/DashboardShell'
import { ADMIN_NAV, INSTRUCTOR_NAV } from './pages/staff/shared'
import Home from './pages/Home'
const L = (f: () => Promise<{ default: React.ComponentType }>) => lazy(f)
const Courses = L(() => import('./pages/Courses')), CourseDetail = L(() => import('./pages/courses/CourseDetail')), NotFound = L(() => import('./pages/NotFound'))
const SignIn = L(() => import('./pages/auth/SignIn')), SignUp = L(() => import('./pages/auth/SignUp'))
const StaffOverview = L(() => import('./pages/staff/Overview')), StaffCourses = L(() => import('./pages/staff/Courses')), CourseEditor = L(() => import('./pages/staff/CourseEditor')), StaffStudents = L(() => import('./pages/staff/Students')), StaffUsers = L(() => import('./pages/staff/Users'))
const Onboarding = L(() => import('./pages/Onboarding')), Learn = L(() => import('./pages/Learn'))
const Overview = L(() => import('./pages/dashboard/Overview')), Learning = L(() => import('./pages/dashboard/Learning')), Discover = L(() => import('./pages/dashboard/Discover')), Planner = L(() => import('./pages/dashboard/Planner'))
const Saved = L(() => import('./pages/dashboard/Saved')), Offline = L(() => import('./pages/dashboard/Offline')), Achievements = L(() => import('./pages/dashboard/Achievements')), Certificates = L(() => import('./pages/dashboard/Certificates'))
const Profile = L(() => import('./pages/dashboard/Profile')), Settings = L(() => import('./pages/dashboard/Settings'))
/** Students must finish (or skip) onboarding once before the dashboard opens. */
function StudentArea({ children }: { children: ReactNode }) {
  const { user } = useAuth(); const loc = useLocation(); useVersion()
  return <RequireAuth roles={['student']}>{user && needsOnboarding(user.id) ? <Navigate to="/onboarding" replace state={{ from: loc.pathname }} /> : children}</RequireAuth>
}
const staff = (r: 'instructor' | 'admin') => <RequireAuth roles={[r]}><DashboardShell nav={r === 'admin' ? ADMIN_NAV : INSTRUCTOR_NAV} tabs={r === 'admin' ? ADMIN_NAV : INSTRUCTOR_NAV} root={`/${r}`} chat={false} /></RequireAuth>
export default function App() {
  return (<Suspense fallback={<p className="p-8 text-muted" role="status">Loading…</p>}><Routes>
    <Route index element={<Home />} />
    <Route path="signin" element={<SignIn />} /><Route path="forgot-password" element={<ForgotPassword />} /><Route path="signup" element={<SignUp />} />
    <Route path="onboarding" element={<RequireAuth roles={['student']}><Onboarding /></RequireAuth>} />
    <Route path="learn/:courseId/:lessonId?" element={<RequireAuth roles={['student']}><Learn /></RequireAuth>} />
    <Route path="dashboard" element={<StudentArea><DashboardShell /></StudentArea>}>
      <Route index element={<Overview />} /><Route path="learning" element={<Learning />} /><Route path="discover" element={<Discover />} /><Route path="planner" element={<Planner />} />
      <Route path="saved" element={<Saved />} /><Route path="offline" element={<Offline />} /><Route path="achievements" element={<Achievements />} /><Route path="certificates" element={<Certificates />} />
      <Route path="profile" element={<Profile />} /><Route path="settings" element={<Settings />} /></Route>
    <Route path="admin" element={staff('admin')}><Route index element={<StaffOverview />} /><Route path="users" element={<StaffUsers />} /><Route path="courses" element={<StaffCourses />} /><Route path="courses/new" element={<CourseEditor />} /><Route path="courses/:id" element={<CourseEditor />} /><Route path="students" element={<StaffStudents />} /></Route>
    <Route path="instructor" element={staff('instructor')}><Route index element={<StaffOverview />} /><Route path="courses" element={<StaffCourses />} /><Route path="courses/new" element={<CourseEditor />} /><Route path="courses/:id" element={<CourseEditor />} /><Route path="students" element={<StaffStudents />} /></Route>
    <Route element={<PublicShell />}><Route path="courses" element={<Courses />} /><Route path="courses/:courseId" element={<CourseDetail />} /><Route path="*" element={<NotFound />} /></Route>
  </Routes></Suspense>)
}
