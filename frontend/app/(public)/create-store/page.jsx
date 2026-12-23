'use client'
import { assets } from "@/assets/assets"
import { useEffect, useState } from "react"
import Image from "next/image"
import toast from "react-hot-toast"
import { useNavigate } from "@/lib/navigation"
import { api } from "@/lib/api"
import { getToken } from "@/lib/auth-client"
import { thumbUrl } from "@/lib/images"
import { isOpen, onTrial, TRIAL_DAYS, trialEnd } from "@/lib/store-status"
import { uploadImage } from "@/lib/upload"
import { useImageCropper } from "@/components/ImageCropper"
import Loading from "@/components/Loading"
import Required from "@/components/Required"

export default function CreateStore() {

    const navigate = useNavigate()

    const [alreadySubmitted, setAlreadySubmitted] = useState(false)
    const [status, setStatus] = useState("")
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useState("")
    // The store can be used now, so its dashboard opens.
    const [open, setOpen] = useState(false)

    const [storeInfo, setStoreInfo] = useState({
        name: "",
        username: "",
        description: "",
        email: "",
        contact: "",
        address: "",
        logo: "",
        image: ""
    })

    const onChangeHandler = (e) => {
        setStoreInfo({ ...storeInfo, [e.target.name]: e.target.value })
    }

    const [cropper, crop] = useImageCropper()
    const pickLogo = async (e) => {
        const [file] = e.target.files
        e.target.value = ''
        const cropped = await crop(file, { title: 'Crop logo' })
        if (cropped) setStoreInfo((info) => ({ ...info, image: cropped }))
    }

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
                const { name, username, description, email, contact, address, logo } = store
                setStoreInfo({ name, username, description, email, contact, address, logo, image: "" })
            } else {
                showStore(store)
            }
        } catch (error) {
            // 404 means no application yet, so show the form
            if (error.status !== 404) toast.error(error.message)
        }
        setLoading(false)
    }

    const onSubmitHandler = async (e) => {
        e.preventDefault()
        const { image, logo, ...details } = storeInfo
        showStore(await api('/api/stores', {
            method: 'POST',
            body: { ...details, logo: image ? await uploadImage(image) : logo },
        }))
    }

    useEffect(() => {
        fetchSellerStatus()
    }, [])

    useEffect(() => {
        if (!open) return
        const timer = setTimeout(() => navigate('/store', { replace: true }), 5000)
        return () => clearTimeout(timer)
    }, [open, navigate])

    return !loading ? (
        <>
            {!alreadySubmitted ? (
                <div className="mx-6 min-h-[70vh] my-16">
                    <form onSubmit={e => toast.promise(onSubmitHandler(e), { loading: "Submitting data...", success: status === "rejected" ? "Application submitted" : "Store created", error: (error) => error.message })} className="max-w-7xl mx-auto flex flex-col items-start gap-3 text-slate-500">
                        {/* Title */}
                        <div>
                            <h1 className="text-3xl ">Add Your <span className="text-slate-800 font-medium">Store</span></h1>
                            <p className="max-w-lg">Submit your store details and start right away. You can use your store for {TRIAL_DAYS} days without approval. After that it goes offline until an admin approves it.</p>
                            {status === "rejected" && <p className="max-w-lg mt-3 text-red-500">Your last application was rejected. Correct the details and submit it again. Your store opens once an admin approves it.</p>}
                        </div>

                        <label className="mt-10 cursor-pointer">
                            Store Logo
                            <Image src={storeInfo.image ? URL.createObjectURL(storeInfo.image) : thumbUrl(storeInfo.logo) || assets.upload_area} className="rounded-lg mt-2 h-16 w-auto" alt="" width={150} height={100} />
                            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickLogo} hidden />
                        </label>

                        <p>Username<Required /></p>
                        <input name="username" required onChange={onChangeHandler} value={storeInfo.username} type="text" placeholder="Enter your store username" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />
                        <p className="text-xs text-slate-400">Your store page: /b/{storeInfo.username.trim().toLowerCase() || "your-store"}. Use lowercase letters, numbers and hyphens.</p>

                        <p>Name<Required /></p>
                        <input name="name" required onChange={onChangeHandler} value={storeInfo.name} type="text" placeholder="Enter your store name" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />

                        <p>Description<Required /></p>
                        <textarea name="description" required onChange={onChangeHandler} value={storeInfo.description} rows={5} placeholder="Enter your store description" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none" />

                        <p>Email<Required /></p>
                        <input name="email" required onChange={onChangeHandler} value={storeInfo.email} type="email" placeholder="Enter your store email" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />

                        <p>Contact Number<Required /></p>
                        <input name="contact" required onChange={onChangeHandler} value={storeInfo.contact} type="text" placeholder="Enter your store contact number" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />

                        <p>Address<Required /></p>
                        <textarea name="address" required onChange={onChangeHandler} value={storeInfo.address} rows={5} placeholder="Enter your store address" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none" />

                        {cropper}
                        <button className="bg-slate-800 text-white px-12 py-2 rounded mt-10 mb-40 active:scale-95 hover:bg-slate-900 transition ">Submit</button>
                    </form>
                </div>
            ) : (
                <div className="min-h-[80vh] flex flex-col items-center justify-center">
                    <p className="sm:text-2xl lg:text-3xl mx-5 font-semibold text-slate-500 text-center max-w-2xl">{message}</p>
                    {open && <p className="mt-5 text-slate-400">redirecting to dashboard in <span className="font-semibold">5 seconds</span></p>}
                </div>
            )}
        </>
    ) : (<Loading />)
}