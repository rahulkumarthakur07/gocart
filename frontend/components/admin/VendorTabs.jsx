'use client'
import Link from "next/link"
import { usePathname } from "next/navigation"

const tabs = [
    { name: 'Approved', href: '/admin/stores' },
    { name: 'Pending approval', href: '/admin/approve' },
]

// Switches between the two lists on the admin Vendors page.
const VendorTabs = () => {
    const pathname = usePathname()

    return (
        <nav aria-label="Vendor lists" className="mb-4 flex gap-2">
            {tabs.map((tab) => {
                const active = pathname === tab.href
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        aria-current={active ? 'page' : undefined}
                        className={`rounded-lg px-3 py-2 text-sm transition ${active ? 'bg-violet-50 font-medium text-violet-600' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        {tab.name}
                    </Link>
                )
            })}
        </nav>
    )
}

export default VendorTabs
