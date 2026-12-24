import { LockIcon } from "lucide-react"

// A number of a tracked link. The API sends null for what the plan does not include.
const LinkFigure = ({ locked, size = 14, children }) => locked
    ? <span title="Comes with a higher plan" className="inline-flex items-center gap-1.5 text-slate-400"><LockIcon size={size} aria-hidden="true" /><span className={size > 14 ? '' : 'sr-only'}>Locked</span></span>
    : children

export default LinkFigure
