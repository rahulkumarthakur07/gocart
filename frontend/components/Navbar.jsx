'use client'
import { CircleHelp, CircleUser, LogOut, Plug, Search, ShoppingBag, ShoppingCart } from "lucide-react";
import Link from "@/components/Link";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import ProfileMenu from "@/components/ProfileMenu";
import { clearSession, getStoredUser, homePathFor } from "@/lib/auth-client";
import { useNavigate } from "@/lib/navigation";
import { isStaff } from "@/lib/permissions";

const Navbar = () => {

    const navigate = useNavigate();

    const [search, setSearch] = useState('')
    const [user, setUser] = useState(null)
    const cartCount = useSelector(state => state.cart.total)

    const handleSearch = (e) => {
        e.preventDefault()
        navigate(`/shop?search=${encodeURIComponent(search)}`)
    }

    useEffect(() => {
        const syncUser = () => setUser(getStoredUser())
        syncUser()
        window.addEventListener('gocart-auth', syncUser)
        window.addEventListener('storage', syncUser)
        return () => {
            window.removeEventListener('gocart-auth', syncUser)
            window.removeEventListener('storage', syncUser)
        }
    }, [])

    const handleLogout = () => {
        clearSession()
        navigate('/', { replace: true })
    }

    const profileItems = user ? [
        { label: 'Profile', href: '/profile', icon: CircleUser },
        { label: homePathFor(user) === '/orders' ? 'My Orders' : 'Dashboard', href: homePathFor(user), icon: ShoppingBag },
        ...(homePathFor(user) === '/orders' || isStaff(user) ? [] : [{ label: 'Integrations', href: homePathFor(user) === '/admin' ? '/admin/integrations' : '/store/integrations', icon: Plug }]),
        { label: 'Help', href: '/', icon: CircleHelp },
        { label: 'Logout', onClick: handleLogout, icon: LogOut, danger: true },
    ] : []

    return (
        <nav className="relative bg-white">
            <div className="mx-6">
                <div className="flex items-center justify-between max-w-7xl mx-auto py-4  transition-all">

                    <Link href="/" className="relative text-4xl font-semibold text-slate-700">
                        <span className="text-green-600">yeti</span>wize<span className="text-green-600 text-5xl leading-0">.</span>
                        <p className="absolute text-xs font-semibold -top-1 -right-8 px-3 p-0.5 rounded-full flex items-center gap-2 text-white bg-green-500">
                            com
                        </p>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden sm:flex items-center gap-4 lg:gap-8 text-slate-600">
                        <Link href="/">Home</Link>
                        <Link href="/shop">Shop</Link>
                        <Link href="/#features">Features</Link>
                        <Link href="/stores">Stores</Link>
                        <Link href="/pricing">Plans</Link>

                        <form onSubmit={handleSearch} className="hidden xl:flex items-center w-xs text-sm gap-2 bg-slate-100 px-4 py-3 rounded-full">
                            <Search size={18} className="text-slate-600" />
                            <input className="w-full bg-transparent outline-none placeholder-slate-600" type="text" placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} required />
                        </form>

                        <Link href="/cart" className="relative flex items-center gap-2 text-slate-600">
                            <ShoppingCart size={18} />
                            Cart
                            <button className="absolute -top-1 left-3 text-[8px] text-white bg-slate-600 size-3.5 rounded-full">{cartCount}</button>
                        </Link>

                        {user ? (
                            <div className="flex items-center gap-3">
                                <Link href={homePathFor(user)} className="text-sm">Hi, {user.name.split(' ')[0]}</Link>
                                <ProfileMenu src={user.image} name={user.name} items={profileItems} />
                            </div>
                        ) : (
                            <Link href="/login" className="px-8 py-2 bg-indigo-500 hover:bg-indigo-600 transition text-white rounded-full">
                                Login
                            </Link>
                        )}

                    </div>

                    {/* Mobile User Button  */}
                    <div className="sm:hidden">
                        {user ? (
                            <ProfileMenu src={user.image} name={user.name} items={profileItems} />
                        ) : (
                            <Link href="/login" className="px-7 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-sm transition text-white rounded-full">
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            </div>
            <hr className="border-gray-300" />
        </nav>
    )
}

export default Navbar
