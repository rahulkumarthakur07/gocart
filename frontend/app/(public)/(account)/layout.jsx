'use client'
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import AccountNav from "@/components/AccountNav"
import Loading from "@/components/Loading"
import { fetchCurrentUser } from "@/lib/auth-client"

// Account pages need a signed-in shopper. They keep the storefront header and footer.
export default function AccountLayout({ children }) {

    const router = useRouter()
    const [status, setStatus] = useState('loading')

    useEffect(() => {
        fetchCurrentUser()
            .then((user) => {
                if (user) setStatus('ready')
                else router.replace(`/login?next=${window.location.pathname}`)
            })
            .catch(() => setStatus('failed'))
    }, [router])

    if (status === 'loading') return <Loading />

    if (status === 'failed') return (
        <div className="min-h-[70vh] mx-6 flex items-center justify-center text-center text-slate-400">
            <h1 className="text-2xl sm:text-4xl font-semibold">Could not load your account</h1>
        </div>
    )

    return (
        <div className="min-h-[70vh] mx-6">
            <div className="max-w-7xl mx-auto mt-10 mb-20">
                <AccountNav />
                {children}
            </div>
        </div>
    )
}
