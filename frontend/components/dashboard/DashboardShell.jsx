'use client'
import { clearSession, getStoredUser } from "@/lib/auth-client"
import { Bell, CircleHelp, CircleUser, LogOut, Menu, Plug, Search, X } from "lucide-react"
import Link from "@/components/Link"
import Avatar from "../Avatar"
import ProfileMenu from "../ProfileMenu"
import { usePathname } from "next/navigation"
import { useNavigate } from "@/lib/navigation"
import { Fragment, useEffect, useMemo, useRef, useState } from "react"

// A link stays active on its own page and on pages that start with one of its `paths`.
export const isActive = (link, pathname) => link.href === pathname || Boolean(link.paths?.some((path) => pathname.startsWith(path)))

const DashboardShell = ({ badge, links, profile, children }) => {
    const pathname = usePathname()
    const navigate = useNavigate()
    const [query, setQuery] = useState('')
    const [searchOpen, setSearchOpen] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const [user, setUser] = useState(null)
    const searchInput = useRef(null)

    useEffect(() => {
        setUser(getStoredUser())
    }, [])

    useEffect(() => {
        if (searchOpen) searchInput.current?.focus()
    }, [searchOpen])

    const current = links.find((link) => isActive(link, pathname)) || links[0]
    const filteredLinks = useMemo(() => {
        const term = query.trim().toLowerCase()
        if (!term) return links
        return links.filter((link) => link.name.toLowerCase().includes(term))
    }, [links, query])

    const displayName = profile?.name || user?.name || 'Yetiwize'
    const displayEmail = profile?.email || user?.email || ''
    const displayImage = profile?.image || user?.image || null

    const handleLogout = () => {
        clearSession()
        navigate('/', { replace: true })
    }

    const sidebar = (
        <div className="flex h-full w-60 flex-col bg-[#F7F8FC]">
            <div className="flex items-center gap-2 px-4 py-4">
                <Link href="/" className="relative text-2xl font-semibold text-slate-700">
                    <span className="text-green-600">yeti</span>wize<span className="text-green-600 text-3xl leading-0">.</span>
                    <span className="absolute text-[10px] font-semibold -top-1 -right-7 px-2 py-0.5 rounded-full text-white bg-green-500">{badge}</span>
                </Link>
            </div>

            <nav className="mt-2 flex-1 space-y-1 overflow-y-auto [scrollbar-width:thin] px-3">
                {filteredLinks.map((link, index) => {
                    const active = isActive(link, pathname)
                    const showGroup = Boolean(link.group) && link.group !== filteredLinks[index - 1]?.group
                    return (
                        <Fragment key={link.href}>
                            {showGroup && <p className="px-3 pb-1 pt-3 text-xs text-slate-400">{link.group}</p>}
                            <Link
                                href={link.href}
                                onClick={() => setMobileOpen(false)}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${active ? 'bg-green-600 text-white' : 'text-slate-600 hover:bg-white'}`}
                            >
                                <link.icon size={18} className={active ? 'text-white' : 'text-green-600'} />
                                {link.name}
                            </Link>
                        </Fragment>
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
            <div className="flex min-h-[calc(100vh-1rem)] overflow-clip rounded-2xl bg-white shadow-sm sm:min-h-[calc(100vh-1.5rem)]">
                {/* Stays in place while the page scrolls. A long menu scrolls by itself. */}
                <aside className="hidden border-r border-slate-100 bg-[#F7F8FC] md:block">
                    <div className="sticky top-3 h-[calc(100vh-1.5rem)]">{sidebar}</div>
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
                    <header className="border-b border-slate-100 px-3 py-4 sm:px-6">
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className={`flex min-w-0 items-center gap-2 sm:gap-3 ${searchOpen ? 'max-md:hidden' : ''}`}>
                                <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-50 md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
                                    <Menu size={18} />
                                </button>
                                <h1 className="truncate text-lg font-semibold text-slate-800 sm:text-xl">{current?.name || 'Dashboard'}</h1>
                            </div>
                            <div className={`ml-auto flex min-w-0 items-center gap-1 sm:gap-2 ${searchOpen ? 'max-md:flex-1' : 'shrink-0'}`}>
                                <label className="hidden w-full max-w-xs items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm text-slate-400 ring-1 ring-slate-200 md:flex">
                                    <Search size={16} />
                                    <input
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Search"
                                        className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                                    />
                                </label>
                                {searchOpen ? (
                                    <>
                                        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm text-slate-400 ring-1 ring-slate-200 md:hidden">
                                            <Search size={16} className="shrink-0" />
                                            <input
                                                ref={searchInput}
                                                value={query}
                                                onChange={(e) => setQuery(e.target.value)}
                                                placeholder="Search"
                                                className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                                            />
                                        </label>
                                        <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-50 md:hidden" onClick={() => setSearchOpen(false)} aria-label="Close search">
                                            <X size={18} />
                                        </button>
                                    </>
                                ) : (
                                    <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-50 md:hidden" onClick={() => setSearchOpen(true)} aria-label="Search">
                                        <Search size={18} />
                                    </button>
                                )}
                                <button className="hidden rounded-full p-2 text-slate-400 hover:bg-slate-50 sm:inline-flex" aria-label="Notifications">
                                    <Bell size={18} />
                                </button>
                                <ProfileMenu
                                    src={displayImage}
                                    name={displayName}
                                    items={[
                                        { label: 'Profile', href: '/profile', icon: CircleUser },
                                        ...(!user?.staff || user?.store ? [{ label: 'Integrations', href: pathname.startsWith('/admin') ? '/admin/integrations' : '/store/integrations', icon: Plug }] : []),
                                        { label: 'Help', href: '/', icon: CircleHelp },
                                        { label: 'Logout', onClick: handleLogout, icon: LogOut, danger: true },
                                    ]}
                                />
                            </div>
                        </div>
                        {searchOpen && query.trim() && (
                            <div className="mt-2 ml-auto w-full max-w-xs overflow-hidden rounded-lg ring-1 ring-slate-200 md:hidden">
                                {filteredLinks.length ? filteredLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => { setQuery(''); setSearchOpen(false) }}
                                        className="flex items-center gap-3 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                                    >
                                        <link.icon size={18} className="text-green-600" />
                                        {link.name}
                                    </Link>
                                )) : <p className="px-3 py-2 text-sm text-slate-400">No matching menus</p>}
                            </div>
                        )}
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
