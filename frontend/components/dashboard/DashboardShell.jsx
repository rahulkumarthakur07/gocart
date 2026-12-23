'use client'
import { clearSession, getStoredUser } from "@/lib/auth-client"
import { Bell, CircleHelp, LogOut, Menu, Search, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

const Avatar = ({ src, name, size = 32 }) => {
    if (src) {
        return (
            <Image
                src={src}
                alt=""
                width={size}
                height={size}
                className="rounded-full object-cover"
                style={{ width: size, height: size }}
            />
        )
    }

    return (
        <span
            className="inline-flex items-center justify-center rounded-full bg-violet-100 text-xs font-medium text-violet-700"
            style={{ width: size, height: size }}
        >
            {(name || 'G').slice(0, 1).toUpperCase()}
        </span>
    )
}

const DashboardShell = ({ badge, links, profile, children }) => {
    const pathname = usePathname()
    const router = useRouter()
    const [query, setQuery] = useState('')
    const [mobileOpen, setMobileOpen] = useState(false)
    const [user, setUser] = useState(null)

    useEffect(() => {
        setUser(getStoredUser())
    }, [])

    const current = links.find((link) => link.href === pathname) || links[0]
    const filteredLinks = useMemo(() => {
        const term = query.trim().toLowerCase()
        if (!term) return links
        return links.filter((link) => link.name.toLowerCase().includes(term))
    }, [links, query])

    const displayName = user?.name || profile?.name || 'Yetiwize'
    const displayEmail = user?.email || profile?.email || ''
    const displayImage = profile?.image || user?.image || null

    const handleLogout = () => {
        clearSession()
        router.push('/')
    }

    const sidebar = (
        <div className="flex h-full w-60 flex-col bg-[#F7F8FC]">
            <div className="flex items-center gap-2 px-4 py-4">
                <Link href="/" className="relative text-2xl font-semibold text-slate-700">
                    <span className="text-green-600">yeti</span>wize<span className="text-green-600 text-3xl leading-0">.</span>com
                </Link>
                <span className="rounded-full bg-green-500 px-2 py-0.5 text-[10px] font-semibold text-white">{badge}</span>
            </div>

            <div className="px-3">
                <label className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm text-slate-400 ring-1 ring-slate-200">
                    <Search size={16} />
                    <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search"
                        className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                    />
                </label>
            </div>

            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
                {filteredLinks.map((link) => {
                    const active = pathname === link.href
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${active ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-white'}`}
                        >
                            <link.icon size={18} className={active ? 'text-white' : 'text-violet-500'} />
                            {link.name}
                        </Link>
                    )
                })}
            </nav>

            <div className="mt-auto border-t border-slate-200/80 p-3">
                <div className="flex items-center gap-3 rounded-lg px-2 py-2">
                    <Avatar src={displayImage} name={displayName} size={36} />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">{displayName}</p>
                        <p className="truncate text-xs text-slate-400">{displayEmail}</p>
                    </div>
                </div>
            </div>
        </div>
    )

    return (
        <div className="min-h-screen bg-[#EEF0F6] p-2 sm:p-3">
            <div className="flex min-h-[calc(100vh-1rem)] overflow-hidden rounded-2xl bg-white shadow-sm sm:min-h-[calc(100vh-1.5rem)]">
                <aside className="hidden border-r border-slate-100 md:block">
                    {sidebar}
                </aside>

                {mobileOpen && (
                    <div className="fixed inset-0 z-40 md:hidden">
                        <button className="absolute inset-0 bg-slate-900/20" onClick={() => setMobileOpen(false)} aria-label="Close menu" />
                        <div className="relative z-10 h-full w-60 bg-[#F7F8FC] shadow-lg">
                            <button className="absolute right-3 top-4 text-slate-500" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                                <X size={18} />
                            </button>
                            {sidebar}
                        </div>
                    </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-4 sm:px-6">
                        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                            <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-50 md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
                                <Menu size={18} />
                            </button>
                            <h1 className="truncate text-lg font-semibold text-slate-800 sm:text-xl">{current?.name || 'Dashboard'}</h1>
                        </div>
                        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                            <button className="hidden rounded-full p-2 text-slate-400 hover:bg-slate-50 sm:inline-flex" aria-label="Help">
                                <CircleHelp size={18} />
                            </button>
                            <button className="hidden rounded-full p-2 text-slate-400 hover:bg-slate-50 sm:inline-flex" aria-label="Notifications">
                                <Bell size={18} />
                            </button>
                            <span className="hidden sm:inline-flex">
                                <Avatar src={displayImage} name={displayName} size={32} />
                            </span>
                            <button
                                onClick={handleLogout}
                                className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-3 py-2 text-sm text-white transition hover:bg-indigo-600 sm:px-4"
                            >
                                <LogOut size={14} />
                                Logout
                            </button>
                        </div>
                    </header>
                    <main className="flex-1 overflow-auto px-4 py-5 sm:px-6">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    )
}

export default DashboardShell
