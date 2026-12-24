'use client'
import { Fragment, useEffect, useState } from "react"
import dynamic from "next/dynamic"
import Loading from "../Loading"
import Link from "@/components/Link"
import { ArrowRightIcon, ChartNoAxesColumnIcon, CircleDollarSignIcon, CircleUserIcon, CreditCardIcon, HomeIcon, LayoutListIcon, LayoutTemplateIcon, LinkIcon, MegaphoneIcon, PackageIcon, PlugIcon, ShapesIcon, ShoppingBasketIcon, StarIcon, StoreIcon, TagIcon, TruckIcon, Undo2Icon, UserCogIcon, UsersIcon } from "lucide-react"
import DashboardShell, { isActive } from "../dashboard/DashboardShell"
import { fetchCurrentUser, getStoredUser, getToken, loginPath } from "@/lib/auth-client"
import { useLoaded } from "@/lib/loaded"
import { can, isStaff, permissionNames } from "@/lib/permissions"
import { isOpen, onTrial, trialEnd, trialLeft } from "@/lib/store-status"
import { useTour } from "@/lib/tour"
import { usePathname, useRouter } from "next/navigation"

const StoreTour = dynamic(() => import("./StoreTour"), { ssr: false })

// `needs` lists the permissions that open a page to staff; any one is enough. Without it
// the page is for the owner only. Pages of one `section` share an item of the menu.
const storeLinks = [
    { name: 'Home', href: '/store', needs: Object.keys(permissionNames), icon: HomeIcon },
    { name: 'All orders', href: '/store/orders', needs: ['orders.read'], icon: LayoutListIcon, section: 'Orders', finds: 'orders' },
    { name: 'Shipping', href: '/store/shipping', needs: ['shipping.write', 'orders.write'], icon: TruckIcon, section: 'Orders' },
    { name: 'Returns', href: '/store/returns', needs: ['orders.read'], icon: Undo2Icon, section: 'Orders' },
    { name: 'Products', href: '/store/manage-product', paths: ['/store/add-product'], needs: ['products.read'], icon: ShoppingBasketIcon, section: 'Products', finds: 'products' },
    { name: 'Categories', href: '/store/categories', paths: ['/store/categories/'], needs: ['products.read'], icon: ShapesIcon, section: 'Products' },
    { name: 'Reviews', href: '/store/reviews', needs: ['reviews.read'], icon: StarIcon, section: 'Products' },
    { name: 'Inventory', href: '/store/inventory', paths: ['/store/inventory/'], needs: ['inventory.read'], icon: PackageIcon },
    { name: 'Customers', href: '/store/customers', needs: ['customers.read'], icon: UsersIcon, finds: 'customers' },
    { name: 'Sales and visitors', href: '/store/analytics', needs: ['orders.read'], icon: ChartNoAxesColumnIcon, section: 'Analytics' },
    { name: 'Earnings', href: '/store/earnings', icon: CircleDollarSignIcon, section: 'Analytics' },
    { name: 'Offers', href: '/store/offers', icon: TagIcon, section: 'Marketing', sectionIcon: MegaphoneIcon },
    { name: 'Links', href: '/store/links', paths: ['/store/links/'], needs: ['orders.read'], icon: LinkIcon, section: 'Marketing' },
    { name: 'Store details', href: '/store/settings', icon: StoreIcon, section: 'Storefront' },
    { name: 'Template', href: '/store/template', paths: ['/store/template/'], icon: LayoutTemplateIcon, section: 'Storefront' },
    { name: 'Integrations', href: '/store/integrations', paths: ['/store/integrations/'], icon: PlugIcon, group: 'Account' },
    { name: 'Staff', href: '/store/staff', icon: UserCogIcon, group: 'Account' },
    { name: 'Subscription', href: '/store/billing', icon: CreditCardIcon, group: 'Account' },
]
const profileLink = { name: 'Profile', href: '/profile', icon: CircleUserIcon, group: 'Account' }

const staffLinks = (staff) => [
    ...storeLinks.filter((link) => link.needs?.some((name) => staff.permissions.includes(name))),
    profileLink,
]

// The same request as the latest orders on Home, so that page does not ask twice.
export const LATEST_ORDERS = '/api/vendor/orders?page=1&pageSize=5&sort=created&dir=desc'

// The orders and returns that need the seller, by page.
const waitingIn = (orders) => {
    if (!orders) return []
    const { ORDER_PLACED: placed = 0, PROCESSING: packing = 0 } = orders.counts
    return [
        { label: 'New orders', count: placed, href: can('orders.read') ? '/store/orders?status=ORDER_PLACED' : '/store/shipping', page: '/store/shipping' },
        { label: 'Orders to ship', count: packing, href: can('orders.read') ? '/store/orders?status=PROCESSING' : '/store/shipping', page: '/store/shipping' },
        { label: 'Returns to answer', count: orders.newReturns || 0, href: '/store/returns?status=REQUESTED', page: '/store/returns' },
    ]
}

const blockedMessage = (store) => {
    if (!store) return 'You do not have a store yet'
    if (store.status === 'pending') return store.trialEndsAt ? 'Your trial has ended. Your store is offline until an admin approves it' : 'Your store is waiting for admin approval'
    if (store.status === 'rejected') return 'Your store application was rejected'
    return 'Your store has been disabled by an admin'
}

const StoreLayout = ({ children }) => {

    const router = useRouter()
    const pathname = usePathname()
    const tour = useTour()
    const [failed, setFailed] = useState(false)
    const [loading, setLoading] = useState(true)
    const [storeInfo, setStoreInfo] = useState(null)
    // The signed-in user, when they work here without owning the store.
    const [staffUser, setStaffUser] = useState(null)

    const show = (user) => {
        setStoreInfo(isStaff(user) ? user.staff.store : user.store)
        setStaffUser(isStaff(user) ? user : null)
    }

    const fetchIsSeller = async () => {
        // Starts with what is known from the last page, so the dashboard does not wait for
        // this check. The API checks every request by itself.
        const known = getToken() && getStoredUser()
        if (isOpen(known?.store || known?.staff?.store)) {
            show(known)
            setLoading(false)
        }
        try {
            const user = await fetchCurrentUser()
            if (!user) return router.replace(loginPath())
            show(user)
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

    const canApply = !failed && !staffUser && (!storeInfo || storeInfo.status === 'rejected')

    const seesWaiting = !loading && isOpen(storeInfo) && can('orders.read', 'shipping.write')
    const { data: orders } = useLoaded(seesWaiting && LATEST_ORDERS)
    const waiting = waitingIn(orders)

    const links = (staffUser ? staffLinks(staffUser.staff) : storeLinks)
        .map((link) => ({ ...link, count: waiting.reduce((sum, { page, count }) => page === link.href ? sum + count : sum, 0) }))
    const pos = pathname === '/store/pos'
    const allowed = links.some((link) => isActive(link, pathname)) || (pos && can('orders.write'))

    return loading ? (
        <Loading />
    ) : isOpen(storeInfo) ? (
        <DashboardShell
            badge={staffUser ? "Staff" : "com"}
            links={links}
            waiting={seesWaiting ? waiting : undefined}
            posHref={can('orders.write') ? '/store/pos' : undefined}
            profile={staffUser ? { name: staffUser.name, email: storeInfo.name, image: staffUser.image } : {
                name: storeInfo?.name,
                email: storeInfo?.email,
                image: storeInfo?.logo,
            }}
        >
            {tour && !staffUser && <StoreTour from={tour} />}
            {onTrial(storeInfo) && (
                <p className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-600">
                    Trial: {trialLeft(storeInfo)} left. An admin has to approve your store by {trialEnd(storeInfo)}. After that it goes offline until it is approved.
                </p>
            )}
            {/* Permissions that changed since the last visit: the page starts again with them. */}
            {allowed ? <Fragment key={String(staffUser?.staff.permissions)}>{children}</Fragment> : <p className="py-20 text-center text-slate-400">You do not have access to this page</p>}
        </DashboardShell>
    ) : (
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
            <h1 className="text-2xl sm:text-4xl font-semibold text-slate-400">{failed ? 'Could not load your store' : staffUser ? `${storeInfo.name} is not active right now` : blockedMessage(storeInfo)}</h1>
            <Link href={canApply ? "/create-store" : "/"} className="bg-slate-700 text-white flex items-center gap-2 mt-8 p-2 px-6 max-sm:text-sm rounded-full">
                {canApply ? 'Create your store' : 'Go to home'} <ArrowRightIcon size={18} />
            </Link>
        </div>
    )
}

export default StoreLayout
