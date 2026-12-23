'use client'
import { useEffect, useState } from "react"
import Loading from "../Loading"
import Link from "next/link"
import { ArrowRightIcon, CircleDollarSignIcon, CreditCardIcon, HomeIcon, LayoutListIcon, PackageIcon, SquarePenIcon, StarIcon, StoreIcon, TagIcon, TruckIcon, UsersIcon } from "lucide-react"
import DashboardShell from "../dashboard/DashboardShell"
import { fetchCurrentUser, getStoredUser } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

const storeLinks = [
    { name: 'Dashboard', href: '/store', icon: HomeIcon },
    { name: 'My Store', href: '/store/settings', icon: StoreIcon },
    { name: 'Products', href: '/store/manage-product', paths: ['/store/add-product'], icon: SquarePenIcon },
    { name: 'Inventory', href: '/store/inventory', paths: ['/store/inventory/'], icon: PackageIcon },
    { name: 'Orders', href: '/store/orders', icon: LayoutListIcon },
    { name: 'Customers', href: '/store/customers', icon: UsersIcon },
    { name: 'Shipping', href: '/store/shipping', icon: TruckIcon },
    { name: 'Offers', href: '/store/offers', icon: TagIcon },
    { name: 'Reviews', href: '/store/reviews', icon: StarIcon },
    { name: 'Earnings', href: '/store/earnings', icon: CircleDollarSignIcon },
    { name: 'Subscription', href: '/store/billing', icon: CreditCardIcon },
]

const blockedMessage = (store) => {
    if (!store) return 'You do not have a store yet'
    if (store.status === 'pending') return 'Your store is waiting for admin approval'
    if (store.status === 'rejected') return 'Your store application was rejected'
    return 'Your store has been disabled by an admin'
}

const StoreLayout = ({ children }) => {

    const router = useRouter()
    const [failed, setFailed] = useState(false)
    const [loading, setLoading] = useState(true)
    const [storeInfo, setStoreInfo] = useState(null)

    const fetchIsSeller = async () => {
        try {
            const user = await fetchCurrentUser()
            if (!user) return router.replace(`/login?next=${window.location.pathname}`)
            setStoreInfo(user.store)
        } catch {
            setFailed(true)
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchIsSeller()
        // Store settings announces changes, so the sidebar shows the new name and logo
        const sync = () => setStoreInfo((current) => getStoredUser()?.store || current)
        window.addEventListener('gocart-auth', sync)
        return () => window.removeEventListener('gocart-auth', sync)
    }, [])

    const canApply = !failed && (!storeInfo || storeInfo.status === 'rejected')

    return loading ? (
        <Loading />
    ) : storeInfo?.status === 'approved' && storeInfo.isActive ? (
        <DashboardShell
            badge="Store"
            links={storeLinks}
            profile={{
                name: storeInfo?.name,
                email: storeInfo?.email,
                image: storeInfo?.logo,
            }}
        >
            {children}
        </DashboardShell>
    ) : (
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
            <h1 className="text-2xl sm:text-4xl font-semibold text-slate-400">{failed ? 'Could not load your store' : blockedMessage(storeInfo)}</h1>
            <Link href={canApply ? "/create-store" : "/"} className="bg-slate-700 text-white flex items-center gap-2 mt-8 p-2 px-6 max-sm:text-sm rounded-full">
                {canApply ? 'Create your store' : 'Go to home'} <ArrowRightIcon size={18} />
            </Link>
        </div>
    )
}

export default StoreLayout
