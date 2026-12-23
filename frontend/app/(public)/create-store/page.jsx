'use client'
import { useEffect, useState } from "react"
import { CheckIcon, ClockIcon, LockIcon } from "lucide-react"
import { useNavigate } from "@/lib/navigation"
import { api } from "@/lib/api"
import { getStoredUser, getToken } from "@/lib/auth-client"
import { isOpen, onTrial, trialEnd } from "@/lib/store-status"
import { uploadImage } from "@/lib/upload"
import Link from "@/components/Link"
import Loading from "@/components/Loading"
import StoreWizard from "@/components/store/StoreWizard"

const empty = { name: '', username: '', description: '', email: '', contact: '', address: '', logo: '', location: null }

export default function CreateStore() {

    const navigate = useNavigate()

    const [alreadySubmitted, setAlreadySubmitted] = useState(false)
    const [status, setStatus] = useState("")
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useState("")
    const [failed, setFailed] = useState("")
    // The store can be used now, so its dashboard opens.
    const [open, setOpen] = useState(false)

    // What the form starts with.
    const [details, setDetails] = useState(empty)

    const showStore = (store) => {
        setStatus(store.status)
        setOpen(isOpen(store))
        setAlreadySubmitted(true)
        if (onTrial(store)) setMessage(`Your store is open. You can use it until ${trialEnd(store)} without approval. After that it goes offline until an admin approves it.`)
        else if (store.status === 'pending') setMessage(`${store.trialEndsAt ? 'Your trial has ended. ' : ''}Your store is waiting for admin approval. You can open your dashboard once it is approved.`)
        else setMessage(store.isActive ? 'Your store is live.' : 'Your store has been disabled by an admin.')
    }

    const fetchSellerStatus = async () => {
        if (!getToken()) {
            navigate('/login?next=/create-store', { replace: true })
            return
        }
        try {
            const store = await api('/api/stores/me')
            if (store.status === 'rejected') {
                setStatus(store.status)
                // Let them correct the details and apply again
                const { name, username, description, email, contact, address, logo, location } = store
                setDetails({ name, username, description, email, contact, address, logo, location })
            } else {
                showStore(store)
            }
        } catch (error) {
            // 404 means no application yet, so show the form
            if (error.status !== 404) return setFailed(error.message)
            setDetails({ ...empty, email: getStoredUser()?.email || '' })
        }
        setLoading(false)
    }

    const submit = async ({ image, ...info }) => {
        showStore(await api('/api/stores', {
            method: 'POST',
            body: { ...info, logo: image ? await uploadImage(image) : info.logo },
        }))
        window.scrollTo({ top: 0 })
    }

    useEffect(() => {
        fetchSellerStatus()
    }, [])

    useEffect(() => {
        if (!open) return
        const timer = setTimeout(() => navigate('/store', { replace: true }), 5000)
        return () => clearTimeout(timer)
    }, [open, navigate])

    if (failed) return <p className="flex min-h-[70vh] items-center justify-center text-slate-400">{failed}</p>
    if (loading) return <Loading />
    if (!alreadySubmitted) return <StoreWizard initial={details} rejected={status === 'rejected'} draftKey={`gocart_new_store_${getStoredUser()?.id}`} onSubmit={submit} />

    const [Icon, title] = open ? [CheckIcon, 'Your store is open'] : status === 'pending' ? [ClockIcon, 'Waiting for approval'] : [LockIcon, 'Your store is closed']

    return (
        <div className="mx-6 flex min-h-[70vh] flex-col items-center justify-center text-center">
            <span className={`flex size-16 items-center justify-center rounded-full ${open ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-500'}`}><Icon size={28} /></span>
            <h1 className="mt-6 text-3xl font-medium text-slate-800">{title}</h1>
            <p className="mt-3 max-w-lg text-slate-500">{message}</p>
            {open && <>
                <Link href="/store" replace className="mt-8 rounded-lg bg-slate-800 px-8 py-3 text-sm font-medium text-white transition hover:bg-slate-900 active:scale-95">Go to my dashboard</Link>
                <p className="mt-4 text-sm text-slate-400">It opens by itself in 5 seconds.</p>
            </>}
        </div>
    )
}
