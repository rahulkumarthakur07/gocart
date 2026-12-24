'use client'
import { useEffect, useState } from "react"
import Loading from "../Loading"
import Link from "@/components/Link"
import { ArrowRightIcon, CreditCardIcon, HistoryIcon, HomeIcon, LayersIcon, LayoutListIcon, LayoutTemplateIcon, MailIcon, PlugIcon, SettingsIcon, ShieldCheckIcon, ShoppingBasketIcon, StarIcon, StoreIcon, TicketPercentIcon, Undo2Icon, UsersIcon } from "lucide-react"
import DashboardShell from "../dashboard/DashboardShell"
import { fetchCurrentUser, getStoredUser, getToken, loginPath } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

const adminLinks = [
    { name: 'Dashboard', href: '/admin', icon: HomeIcon },
    { name: 'Vendors', href: '/admin/stores', paths: ['/admin/approve'], icon: StoreIcon, group: 'Marketplace' },
    { name: 'Customers', href: '/admin/customers', icon: UsersIcon, group: 'Marketplace' },
    { name: 'Users & roles', href: '/admin/users', icon: ShieldCheckIcon, group: 'Marketplace' },
    // The page of the shared categories has no item of its own, but keeps working.
    { name: 'Products', href: '/admin/products', paths: ['/admin/offers', '/admin/categories'], icon: ShoppingBasketIcon, group: 'Catalog' },
    { name: 'Reviews', href: '/admin/reviews', icon: StarIcon, group: 'Catalog' },
    { name: 'Orders', href: '/admin/orders', icon: LayoutListIcon, group: 'Sales' },
    { name: 'Returns', href: '/admin/returns', icon: Undo2Icon, group: 'Sales' },
    { name: 'Coupons', href: '/admin/coupons', icon: TicketPercentIcon, group: 'Marketing' },
    { name: 'Newsletter', href: '/admin/newsletter', icon: MailIcon, group: 'Marketing' },
    { name: 'Templates', href: '/admin/templates', paths: ['/admin/templates/'], icon: LayoutTemplateIcon, group: 'Storefronts' },
    { name: 'Plans & pricing', href: '/admin/plans', icon: LayersIcon, group: 'Plans' },
    { name: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCardIcon, group: 'Plans' },
    { name: 'Integrations', href: '/admin/integrations', paths: ['/admin/integrations/'], icon: PlugIcon, group: 'Plans' },
    { name: 'Settings', href: '/admin/settings', paths: ['/admin/settings/'], icon: SettingsIcon, group: 'Platform' },
    { name: 'Activity', href: '/admin/activity', icon: HistoryIcon, group: 'Platform' },
]

const AdminLayout = ({ children }) => {

    const router = useRouter()
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const fetchIsAdmin = async () => {
        // Starts with what is known from the last page, like StoreLayout.
        const known = getToken() && getStoredUser()
        if (known?.role === 'ADMIN') {
            setUser(known)
            setLoading(false)
        }
        try {
            const current = await fetchCurrentUser()
            if (!current) return router.replace(loginPath())
            setUser(current)
        } catch (error) {
            console.error('Could not check your account:', error.message)
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchIsAdmin()
    }, [])

    return loading ? (
        <Loading />
    ) : user?.role === 'ADMIN' ? (
        <DashboardShell
            badge="Admin"
            links={adminLinks}
            profile={{ name: user.name, email: user.email, image: user.image }}
        >
            {children}
        </DashboardShell>
    ) : (
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
            <h1 className="text-2xl sm:text-4xl font-semibold text-slate-400">You are not authorized to access this page</h1>
            <Link href="/" className="bg-slate-700 text-white flex items-center gap-2 mt-8 p-2 px-6 max-sm:text-sm rounded-full">
                Go to home <ArrowRightIcon size={18} />
            </Link>
        </div>
    )
}

export default AdminLayout
