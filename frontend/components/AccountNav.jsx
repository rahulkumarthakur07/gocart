'use client'
import Link from "@/components/Link"
import { usePathname } from "next/navigation"

const links = [
    { name: 'My Orders', href: '/orders' },
    { name: 'Addresses', href: '/addresses' },
    { name: 'My Reviews', href: '/reviews' },
    { name: 'Profile', href: '/profile' },
]

const AccountNav = () => {
    const pathname = usePathname()

    return (
        <nav aria-label="My account" className="flex flex-wrap gap-2 sm:gap-4">
            {links.map((link) => {
                const active = pathname === link.href
                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        aria-current={active ? 'page' : undefined}
                        className={`px-5 py-2 rounded-lg text-xs sm:text-sm transition ${active ? 'bg-slate-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-600 hover:text-white'}`}
                    >
                        {link.name}
                    </Link>
                )
            })}
        </nav>
    )
}

export default AccountNav
