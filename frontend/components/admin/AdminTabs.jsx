'use client'
import SectionTabs from "@/components/dashboard/SectionTabs"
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

    return <SectionTabs label={group} tabs={groups[group]} isActive={(tab) => pathname === tab.href} className="mb-5" />
}

export default AdminTabs
