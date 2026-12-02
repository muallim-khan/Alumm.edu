export const SHORTCUTS: [string, string][] = [['Alt + Shift + A', 'Open accessibility options'], ['Alt + Shift + R', 'Read aloud, pause or resume'], ['Alt + Shift + V', 'Turn voice control on or off'], ['Alt + Shift + N', 'Next lesson'], ['Alt + Shift + P', 'Previous lesson'], ['Alt + Shift + C', 'Mark lesson as completed'], ['Alt + Shift + F', 'Focus mode on or off'], ['Alt + Shift + M', 'Switch scanning on or off'], ['Alt + Shift + S', 'Jump to search'], ['Alt + Shift + H', 'Go to your home page'], ['Alt + Shift + /', 'Show this help'], ['Esc', 'Leave focus mode or close a window']]
export const VOICE: [string, string[]][] = [
  ['Go anywhere', ['“Go to courses”', '“Open my learning”', '“Go to study planner”', '“Open certificates”', '“Open machine learning” (any course name)', '“Go back”']],
  ['Lessons', ['“Read this lesson” or “Read this page”', '“Pause”, “Resume”, “Stop reading”', '“Faster” or “Slower”', '“Next lesson”, “Previous lesson”', '“Mark as completed”']],
  ['Buttons and links', ['“Click enrol now”', '“Press save for later”', '“Open continue learning”']],
  ['Settings', ['“Dark mode”, “Light mode”, “High contrast”', '“Bigger text”, “Smaller text”', '“Data saver on” or “off”', '“Focus mode on”, “Dyslexia mode on”, “Reading ruler on”', '“Scroll down”, “Scroll up”, “Scroll to top”']],
  ['Control', ['“What can I say?”', '“Stop listening”']],
]
const T = (p: string, a: string[]) => ({ p, a })
/** Spoken page names mapped to routes for the current role. */
export function routeFor(raw: string, role?: string): { to: string; name: string } | null {
  const t = raw.toLowerCase(), has = (...w: string[]) => w.some((x) => t.includes(x))
  const admin = role === 'admin', inst = role === 'instructor', stu = role === 'student'
  const home = admin ? '/admin' : inst ? '/instructor' : stu ? '/dashboard' : '/signin'
  if (has('sign in', 'signin', 'log in', 'login')) return { to: '/signin', name: 'sign in' }
  if (has('sign up', 'signup', 'register', 'create account', 'create an account')) return { to: '/signup', name: 'sign up' }
  if (has('forgot password', 'reset password')) return { to: '/forgot-password', name: 'password reset' }
  if (has('my learning', 'my courses', 'enrolled')) return { to: admin ? '/admin/courses' : inst ? '/instructor/courses' : '/dashboard/learning', name: admin || inst ? 'courses' : 'my learning' }
  if (has('discover')) return { to: stu ? '/dashboard/discover' : '/courses', name: 'discover courses' }
  if (has('planner', 'schedule', 'timetable')) return { to: '/dashboard/planner', name: 'study planner' }
  if (has('saved')) return { to: '/dashboard/saved', name: 'saved courses' }
  if (has('offline')) return { to: '/dashboard/offline', name: 'offline library' }
  if (has('achievement', 'badge')) return { to: '/dashboard/achievements', name: 'achievements' }
  if (has('certificate')) return { to: '/dashboard/certificates', name: 'certificates' }
  if (has('profile')) return { to: '/dashboard/profile', name: 'your profile' }
  if (has('preferences', 'questionnaire', 'personalise', 'personalize')) return { to: '/onboarding?edit=1', name: 'your preferences' }
  if (has('settings')) return { to: '/dashboard/settings', name: 'settings' }
  if (admin && has('users', 'people')) return { to: '/admin/users', name: 'users' }
  if (has('student progress', 'my students', 'students', 'learners')) return { to: admin ? '/admin/students' : '/instructor/students', name: 'student progress' }
  if (has('new course', 'create a course', 'create course')) return { to: admin ? '/admin/courses/new' : '/instructor/courses/new', name: 'new course' }
  if (has('dashboard', 'overview', 'my account')) return { to: home, name: 'your dashboard' }
  if (has('home page', 'homepage', 'home', 'landing')) return { to: '/', name: 'the home page' }
  if (has('courses', 'course catalogue', 'catalog', 'all courses', 'browse')) return { to: admin ? '/admin/courses' : inst ? '/instructor/courses' : '/courses', name: 'courses' }
  void T
  return null
}
