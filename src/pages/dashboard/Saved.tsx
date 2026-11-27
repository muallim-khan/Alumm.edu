import { Bookmark } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useVersion } from '../../lib/storage'
import { courses } from '../../services/courseService'
import { savedIds } from '../../services/progressService'
import CourseCard from '../../components/courses/CourseCard'
import { Empty, PageHead } from '../../components/ui/bits'
export default function Saved() {
  const { user } = useAuth(); useVersion(); const list = savedIds(user!.id).map((id) => courses.find((c) => c.id === id)!).filter(Boolean)
  return (<div><PageHead title="Saved Courses" sub="Courses you bookmarked to revisit later." />
    {list.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <CourseCard key={c.id} c={c} />)}</div> : <Empty icon={Bookmark} title="No saved courses yet" text="Tap the bookmark on any course to keep it here." to="/dashboard/discover" cta="Discover courses" />}</div>)
}
