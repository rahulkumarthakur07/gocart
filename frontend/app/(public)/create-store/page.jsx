'use client'
import { assets } from "@/assets/assets"
import { useEffect, useState } from "react"
import Image from "next/image"
import toast from "react-hot-toast"
import { useNavigate } from "@/lib/navigation"
import { api } from "@/lib/api"
import { getToken } from "@/lib/auth-client"
import { thumbUrl } from "@/lib/images"
import { uploadImage } from "@/lib/upload"
import { useImageCropper } from "@/components/ImageCropper"
import Loading from "@/components/Loading"

export default function CreateStore() {

    const navigate = useNavigate()

    const [alreadySubmitted, setAlreadySubmitted] = useState(false)
    const [status, setStatus] = useState("")
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useState("")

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

    const fetchSellerStatus = async () => {
        if (!getToken()) {
            navigate('/login?next=/create-store', { replace: true })
            return
        }
        try {
            const store = await api('/api/stores/me')
            setStatus(store.status)
            if (store.status === 'rejected') {
                // Let them correct the details and apply again
                const { name, username, description, email, contact, address, logo } = store
                setStoreInfo({ name, username, description, email, contact, address, logo, image: "" })
            } else {
                setAlreadySubmitted(true)
                setMessage(store.status !== 'approved'
                    ? 'Your store application is waiting for admin review. You can open your dashboard once it is approved.'
                    : store.isActive ? 'Your store is live.' : 'Your store has been disabled by an admin.')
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
        await api('/api/stores', {
            method: 'POST',
            body: { ...details, logo: image ? await uploadImage(image) : logo },
        })
        setStatus('pending')
        setAlreadySubmitted(true)
        setMessage('Your store application is waiting for admin review. You can open your dashboard once it is approved.')
    }

    useEffect(() => {
        fetchSellerStatus()
    }, [])

    useEffect(() => {
        if (status !== 'approved') return
        const timer = setTimeout(() => navigate('/store', { replace: true }), 5000)
        return () => clearTimeout(timer)
    }, [status, navigate])

    return !loading ? (
        <>
            {!alreadySubmitted ? (
                <div className="mx-6 min-h-[70vh] my-16">
                    <form onSubmit={e => toast.promise(onSubmitHandler(e), { loading: "Submitting data...", success: "Application submitted", error: (error) => error.message })} className="max-w-7xl mx-auto flex flex-col items-start gap-3 text-slate-500">
                        {/* Title */}
                        <div>
                            <h1 className="text-3xl ">Add Your <span className="text-slate-800 font-medium">Store</span></h1>
                            <p className="max-w-lg">To become a seller on Yetiwize, submit your store details for review. Your store will be activated after admin verification.</p>
                            {status === "rejected" && <p className="max-w-lg mt-3 text-red-500">Your last application was rejected. Correct the details and submit it again.</p>}
                        </div>

                        <label className="mt-10 cursor-pointer">
                            Store Logo
                            <Image src={storeInfo.image ? URL.createObjectURL(storeInfo.image) : thumbUrl(storeInfo.logo) || assets.upload_area} className="rounded-lg mt-2 h-16 w-auto" alt="" width={150} height={100} />
                            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickLogo} hidden />
                        </label>

                        <p>Username</p>
                        <input name="username" onChange={onChangeHandler} value={storeInfo.username} type="text" placeholder="Enter your store username" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />
                        <p className="text-xs text-slate-400">Your store page: /b/{storeInfo.username.trim().toLowerCase() || "your-store"}. Use lowercase letters, numbers and hyphens.</p>

                        <p>Name</p>
                        <input name="name" onChange={onChangeHandler} value={storeInfo.name} type="text" placeholder="Enter your store name" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />

                        <p>Description</p>
                        <textarea name="description" onChange={onChangeHandler} value={storeInfo.description} rows={5} placeholder="Enter your store description" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none" />

                        <p>Email</p>
                        <input name="email" onChange={onChangeHandler} value={storeInfo.email} type="email" placeholder="Enter your store email" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />

                        <p>Contact Number</p>
                        <input name="contact" onChange={onChangeHandler} value={storeInfo.contact} type="text" placeholder="Enter your store contact number" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded" />

                        <p>Address</p>
                        <textarea name="address" onChange={onChangeHandler} value={storeInfo.address} rows={5} placeholder="Enter your store address" className="border border-slate-300 outline-slate-400 w-full max-w-lg p-2 rounded resize-none" />

                        {cropper}
                        <button className="bg-slate-800 text-white px-12 py-2 rounded mt-10 mb-40 active:scale-95 hover:bg-slate-900 transition ">Submit</button>
                    </form>
                </div>
            ) : (
                <div className="min-h-[80vh] flex flex-col items-center justify-center">
                    <p className="sm:text-2xl lg:text-3xl mx-5 font-semibold text-slate-500 text-center max-w-2xl">{message}</p>
                    {status === "approved" && <p className="mt-5 text-slate-400">redirecting to dashboard in <span className="font-semibold">5 seconds</span></p>}
                </div>
            )}
        </>
    ) : (<Loading />)
}