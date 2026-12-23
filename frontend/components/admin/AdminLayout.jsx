'use client'
import { useEffect, useState } from "react"
import Loading from "../Loading"
import Link from "next/link"
import { ArrowRightIcon, CreditCardIcon, HomeIcon, LayoutListIcon, SettingsIcon, ShoppingBasketIcon, StarIcon, StoreIcon, TagsIcon, TicketPercentIcon, UsersIcon } from "lucide-react"
import DashboardShell from "../dashboard/DashboardShell"
import { fetchCurrentUser } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

const adminLinks = [
    { name: 'Dashboard', href: '/admin', icon: HomeIcon },
    { name: 'Vendors', href: '/admin/stores', paths: ['/admin/approve'], icon: StoreIcon },
    { name: 'Customers', href: '/admin/customers', icon: UsersIcon },
    { name: 'Products', href: '/admin/products', paths: ['/admin/offers'], icon: ShoppingBasketIcon },
    { name: 'Categories', href: '/admin/categories', icon: TagsIcon },
    { name: 'Orders', href: '/admin/orders', icon: LayoutListIcon },
    { name: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCardIcon },
    { name: 'Coupons', href: '/admin/coupons', icon: TicketPercentIcon },
    { name: 'Reviews', href: '/admin/reviews', icon: StarIcon },
    { name: 'Settings', href: '/admin/settings', paths: ['/admin/settings/'], icon: SettingsIcon },
]

const AdminLayout = ({ children }) => {

    const router = useRouter()
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const fetchIsAdmin = async () => {
        try {
            const current = await fetchCurrentUser()
            if (!current) return router.replace(`/login?next=${window.location.pathname}`)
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
