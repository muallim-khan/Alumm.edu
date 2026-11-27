import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Empty } from '../components/ui/bits'
export default function NotFound() { return <div className="mx-auto max-w-xl px-4 py-20"><Empty icon={Compass} title="We could not find that page" text="The link may be old, or the course may have moved." to="/courses" cta="Browse courses" /><p className="mt-4 text-center"><Link to="/" className="font-semibold underline">Back to home</Link></p></div> }
