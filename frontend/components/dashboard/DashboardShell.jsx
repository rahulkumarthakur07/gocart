'use client'
import { clearSession, getStoredUser } from "@/lib/auth-client"
import { CircleHelp, CircleUser, LogOut, Menu, PanelLeft, Plug, ScanBarcode, Search, X } from "lucide-react"
import Image from "next/image"
import Link from "@/components/Link"
import mark from "@/assets/mark.png"
import Avatar from "../Avatar"
import ProfileMenu from "../ProfileMenu"
import { ActionSlot } from "./PageAction"
import QuickSearch from "./QuickSearch"
import SectionTabs, { Count } from "./SectionTabs"
import WaitingMenu from "./WaitingMenu"
import { usePathname } from "next/navigation"
import { useNavigate } from "@/lib/navigation"
import { Fragment, useEffect, useState } from "react"

// A link stays active on its own page and on pages that start with one of its `paths`.
export const isActive = (link, pathname) => link.href === pathname || Boolean(link.paths?.some((path) => pathname.startsWith(path)))

// Links with the same `section` share one item of the menu, which opens the first of them. The
// others are tabs on those pages. A section with one link left, for staff, is just that link.
const menuOf = (links) => {
    const items = []
    for (const link of links) {
        const item = link.section && items.find(({ section }) => section === link.section)
        if (item) item.links.push(link)
        else items.push({ section: link.section, group: link.group, links: [link] })
    }
    return items.map(({ section, group, links: [first, ...others] }) => ({
        name: others.length ? section : first.name,
        href: first.href,
        icon: others.length && first.sectionIcon || first.icon,
        group,
        links: [first, ...others],
        count: [first, ...others].reduce((sum, { count }) => sum + (count || 0), 0),
    }))
}

const todayTitle = () => new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

// links: [{ name, href, icon, paths, section, sectionIcon, group, count, finds }]
// waiting: what the bell shows, or nothing for no bell. posHref: the counter, for a store.
const DashboardShell = ({ badge, links, profile, waiting, posHref, children }) => {
    const pathname = usePathname()
    const navigate = useNavigate()
    const [searchOpen, setSearchOpen] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const [user, setUser] = useState(null)
    const [slot, setSlot] = useState(null)
    const [mini, setMini] = useState(false)
    const [dayTitle, setDayTitle] = useState('Home')

    useEffect(() => {
        setUser(getStoredUser())
        setMini(localStorage.getItem('yetiwize-side') === 'mini')
        setDayTitle(todayTitle())
    }, [])

    useEffect(() => {
        if (!mobileOpen) return
        const onKey = (event) => event.key === 'Escape' && setMobileOpen(false)
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
    }, [mobileOpen])

    const menu = menuOf(links)
    const isOpen = (item) => item.links.some((link) => isActive(link, pathname))
    const pos = pathname === '/store/pos'
    const current = menu.find(isOpen) || (pos ? { name: 'POS', links: [] } : menu[0])
    const quick = menu.slice(0, 4)
    const title = pathname === '/store' ? dayTitle : current.name
    // Home is a long summary. Its title and date range scroll away with the figures.
    const home = pathname === '/store' || pathname === '/admin'
    // Home keeps its title. The other menu screens start with their tabs, or with the page itself.
    const hideTitle = !home

    const displayName = profile?.name || user?.name || 'Yetiwize'
    const displayEmail = profile?.email || user?.email || ''
    const displayImage = profile?.image || user?.image || null

    const handleLogout = () => {
        clearSession()
        navigate('/', { replace: true })
    }

    const fold = () => {
        const next = !mini
        setMini(next)
        localStorage.setItem('yetiwize-side', next ? 'mini' : 'full')
    }

    const logo = (compact) => compact ? (
        <Link href="/" aria-label="Yetiwize home">
            <Image src={mark} alt="" width={36} height={36} className="size-9 object-contain" />
        </Link>
    ) : (
        <Link href="/" className="flex items-center gap-2" aria-label="Yetiwize home">
            <Image src={mark} alt="" width={32} height={32} className="size-8 shrink-0 object-contain" />
            <span className="relative text-[25px] font-semibold leading-none tracking-tight text-slate-800">
                <span className="text-green-600">yeti</span>wize<span className="text-green-600">.</span>
                <span className="absolute -right-3 -top-2 inline-flex h-4 min-w-7 items-center justify-center rounded-[9px] bg-[#01c65b] px-[7px] text-[10px] font-semibold leading-none text-white">{badge}</span>
            </span>
        </Link>
    )

    const sidebar = (compact) => (
        <div className="flex h-full flex-col bg-white">
            <div className={`flex shrink-0 items-center ${compact ? 'justify-center px-2 py-6' : 'px-[22px] pb-6 pt-6'}`}>{logo(compact)}</div>

            <nav aria-label="Menu" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-1">
                {menu.map((item, index) => {
                    const active = isOpen(item)
                    const showGroup = Boolean(item.group) && item.group !== menu[index - 1]?.group
                    return (
                        <Fragment key={item.href}>
                            {showGroup && <hr className={`my-3 border-slate-200 ${compact ? 'mx-1.5' : 'mx-3'}`} />}
                            <Link
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                aria-current={active ? 'page' : undefined}
                                title={compact ? item.name : undefined}
                                className={`relative flex min-h-[42px] items-center gap-3 rounded-[10px] px-3 text-[15px] transition ${compact ? 'justify-center px-0' : ''} ${active ? 'bg-green-50 font-medium text-green-800' : 'text-slate-800 hover:bg-slate-50'}`}
                            >
                                <item.icon size={19} className={active ? 'text-green-700' : 'text-slate-500'} />
                                {!compact && item.name}
                                <Count value={item.count} className={compact ? 'absolute right-0 top-0.5' : 'ml-auto'} />
                            </Link>
                        </Fragment>
                    )
                })}
            </nav>

            <div className={`mt-auto border-t border-slate-200 ${compact ? 'px-2 py-3' : 'px-3 py-3'}`}>
                <div className={`flex items-center gap-2.5 ${compact ? 'justify-center' : 'px-1'}`}>
                    <Avatar src={displayImage} name={displayName} size={36} />
                    {!compact && (
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-800">{displayName}</p>
                            <p className="truncate text-xs text-slate-500">{displayEmail}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )

    return (
        // The window stays put. The menu, the top bar and the page tabs stay on screen, and only
        // the page content scrolls. A page with data-fills (the page editors) scrolls its own parts.
        <div className="dash flex h-dvh min-h-0 overflow-hidden bg-slate-50">
            {/* A long menu scrolls by itself. */}
            <aside className={`hidden h-full shrink-0 border-r border-slate-200 md:block ${mini ? 'w-[68px]' : 'w-[232px]'}`}>{sidebar(mini)}</aside>

            {mobileOpen && (
                <div className="fixed inset-0 z-40 md:hidden">
                    <button className="absolute inset-0 bg-[rgb(6_20_12_/_0.45)]" onClick={() => setMobileOpen(false)} aria-label="Close menu" />
                    <div className="absolute left-0 top-0 h-full w-[260px] shadow-lg">
                        {sidebar(false)}
                        <button className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-50" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                            <X size={18} />
                        </button>
                    </div>
                </div>
            )}

            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                <header className="z-30 flex h-16 shrink-0 items-center gap-2.5 bg-slate-50 px-4 md:px-7">
                    <button type="button" onClick={fold} aria-label="Sidebar" aria-expanded={!mini} className="hidden size-10 place-items-center rounded-[10px] border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 md:grid">
                        <PanelLeft size={18} />
                    </button>
                    {searchOpen ? (
                        <>
                            <QuickSearch links={links} autoFocus className="flex-1 md:hidden" onDone={() => setSearchOpen(false)} />
                            <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden" onClick={() => setSearchOpen(false)} aria-label="Close search">
                                <X size={18} />
                            </button>
                        </>
                    ) : (
                        <button type="button" className="grid size-10 place-items-center rounded-[10px] border border-slate-200 bg-white text-slate-500 md:hidden" onClick={() => setMobileOpen(true)} aria-label="Menu">
                            <Menu size={18} />
                        </button>
                    )}
                    <QuickSearch links={links} className="hidden w-full max-w-[420px] md:block" />
                    <div className={`ml-auto flex items-center gap-1 sm:gap-2 ${searchOpen ? 'max-md:hidden' : ''}`}>
                        <button type="button" className="grid size-10 place-items-center rounded-[10px] border border-slate-200 bg-white text-slate-500 md:hidden" onClick={() => setSearchOpen(true)} aria-label="Search">
                            <Search size={18} />
                        </button>
                        {posHref && (
                            <Link href={posHref} className="inline-flex h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-[10px] border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 hover:bg-slate-50">
                                <ScanBarcode size={16} /> <span className="max-sm:sr-only">POS</span>
                            </Link>
                        )}
                        {waiting && <WaitingMenu items={waiting} />}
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
                </header>

                <div className="flex min-h-0 flex-1 flex-col px-4 pt-1.5 sm:px-6 md:px-7">
                    {!home && (hideTitle
                        ? <h1 className="sr-only">{title}</h1>
                        : (
                            <div className="mb-4 flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-3">
                                <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-slate-800">{title}</h1>
                                <div ref={setSlot} className="empty:hidden" />
                            </div>
                        ))}
                    {!home && current.links.length > 1 && (hideTitle
                        ? (
                            <div className="mb-4 flex shrink-0 flex-wrap items-end justify-between gap-3">
                                <SectionTabs label={current.name} tabs={current.links} isActive={(tab) => isActive(tab, pathname)} className="min-w-0 flex-1" />
                                <div ref={setSlot} className="flex shrink-0 justify-end pb-2 empty:hidden" />
                            </div>
                        )
                        : <SectionTabs label={current.name} tabs={current.links} isActive={(tab) => isActive(tab, pathname)} className="mb-4 shrink-0" />)}
                    {!home && hideTitle && current.links.length < 2 && <div ref={setSlot} className="mb-3 flex shrink-0 justify-end empty:hidden" />}
                    <main className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto pb-24 md:pb-6 has-[[data-fill]]:overflow-hidden lg:has-[[data-fills]]:overflow-hidden lg:has-[[data-fills]]:pb-0">
                        {home && (
                            <div className="mb-4 flex min-h-11 flex-wrap items-center justify-between gap-3">
                                <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-slate-800">{title}</h1>
                                <div ref={setSlot} className="empty:hidden" />
                            </div>
                        )}
                        <ActionSlot value={slot}>{children}</ActionSlot>
                    </main>
                </div>
            </div>

            <nav aria-label="Main pages" className="fixed inset-x-0 bottom-0 z-30 grid grid-flow-col auto-cols-fr border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] text-[13px] md:hidden">
                {quick.map((item) => {
                    const active = item === current
                    return (
                        <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined} className={`flex flex-col items-center gap-0.5 py-2 ${active ? 'font-medium text-green-700' : 'text-slate-500'}`}>
                            <span className="relative">
                                <item.icon size={20} />
                                <Count value={item.count} className="absolute -right-4 -top-1.5 scale-90" />
                            </span>
                            {item.name}
                        </Link>
                    )
                })}
                <button type="button" data-tour="menu" onClick={() => setMobileOpen(true)} aria-haspopup="menu" className={`flex flex-col items-center gap-0.5 py-2 ${quick.includes(current) ? 'text-slate-500' : 'font-medium text-green-700'}`}>
                    <Menu size={20} /> More
                </button>
            </nav>
        </div>
    )
}

export default DashboardShell
