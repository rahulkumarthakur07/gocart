'use client'
import Link from "@/components/Link"
import { getStoredUser } from "@/lib/auth-client"
import { isStaff } from "@/lib/permissions"

// Says what a higher plan adds. Only the owner can change the plan.
const PlanNote = ({ children }) => (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white border border-slate-100 p-5 text-sm">
        <p>{children}</p>
        {!isStaff(getStoredUser()) && <Link href="/store/billing" className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800">See plans</Link>}
    </div>
)

export default PlanNote
