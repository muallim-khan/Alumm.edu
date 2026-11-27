import { BookOpen, GraduationCap, LayoutDashboard, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
export const ADMIN_NAV = [['/admin', 'Overview', LayoutDashboard], ['/admin/users', 'Users', Users], ['/admin/courses', 'Courses', BookOpen], ['/admin/students', 'Student progress', GraduationCap]] as const
export const INSTRUCTOR_NAV = [['/instructor', 'Overview', LayoutDashboard], ['/instructor/courses', 'My courses', BookOpen], ['/instructor/students', 'My students', Users]] as const
export function useStaff() { const { user } = useAuth(); const admin = user!.role === 'admin'; return { user: user!, admin, base: admin ? '/admin' : '/instructor' } }
export const StatusTag = ({ s }: { s?: string }) => <span className={`tag ${s === 'suspended' || s === 'draft' ? '' : 'text-[var(--brand)]'}`}>{s === 'suspended' ? 'Suspended' : s === 'draft' ? 'Draft' : s === 'published' ? 'Published' : 'Active'}</span>
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = name; a.click(); URL.revokeObjectURL(a.href)
}
