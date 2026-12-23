'use client'
import { useEffect, useState } from "react"
import Loading from "../Loading"
import Link from "next/link"
import { ArrowRightIcon, CreditCardIcon, HomeIcon, MailIcon, ShieldCheckIcon, StoreIcon, TagIcon, TicketPercentIcon } from "lucide-react"
import DashboardShell from "../dashboard/DashboardShell"
import { fetchCurrentUser } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

const adminLinks = [
    { name: 'Dashboard', href: '/admin', icon: HomeIcon },
    { name: 'Stores', href: '/admin/stores', icon: StoreIcon },
    { name: 'Approve Store', href: '/admin/approve', icon: ShieldCheckIcon },
    { name: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCardIcon },
    { name: 'Offers', href: '/admin/offers', icon: TagIcon },
    { name: 'Coupons', href: '/admin/coupons', icon: TicketPercentIcon },
    { name: 'Email SMTP', href: '/admin/smtp', icon: MailIcon },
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
