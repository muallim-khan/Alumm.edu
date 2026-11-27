import CourseBrowser from '../components/courses/CourseBrowser'
import { PageHead } from '../components/ui/bits'
export default function Courses() {
  return <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6"><PageHead title="All courses" sub="Short, structured courses. Open any course to see the full curriculum before you enrol." /><CourseBrowser /></div>
}
