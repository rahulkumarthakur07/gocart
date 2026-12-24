'use client'
import Link from "@/components/Link"
import { usePathname } from "next/navigation"

const groups = {
    Vendors: [
        { name: 'Approved', href: '/admin/stores' },
        { name: 'Pending approval', href: '/admin/approve' },
    ],
    Products: [
        { name: 'All products', href: '/admin/products' },
        { name: 'Offers', href: '/admin/offers' },
    ],
    Integrations: [
        { name: 'All integrations', href: '/admin/integrations' },
        { name: 'Store access', href: '/admin/integrations/requests' },
        { name: 'AI assistant', href: '/admin/integrations/ai' },
    ],
    Templates: [
        { name: 'Templates', href: '/admin/templates' },
        { name: 'Store pages', href: '/admin/templates/stores' },
    ],
    Settings: [
        { name: 'Email', href: '/admin/settings' },
        { name: 'Currencies', href: '/admin/settings/currencies' },
        { name: 'Banner', href: '/admin/settings/banner' },
        { name: 'Contact', href: '/admin/settings/contact' },
    ],
}

// Switches between the lists that share one sidebar item.
const AdminTabs = ({ group }) => {
    const pathname = usePathname()

    return (
        <nav aria-label={group} className="mb-4 flex flex-wrap gap-2">
            {groups[group].map((tab) => {
                const active = pathname === tab.href
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        aria-current={active ? 'page' : undefined}
                        className={`rounded-lg px-3 py-2 text-sm transition ${active ? 'bg-green-50 font-medium text-green-700' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        {tab.name}
                    </Link>
                )
            })}
        </nav>
    )
}

export default AdminTabs
