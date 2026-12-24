'use client'
import { XIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"
import { useDispatch } from "react-redux"
import PhoneInput from "@/components/PhoneInput"
import { api } from "@/lib/api"
import { addAddress } from "@/lib/features/address/addressSlice"

// The classes of the marketplace. A themed store passes its own.
export const dialogLook = {
    overlay: 'bg-white/60 h-screen items-center',
    box: 'max-w-sm mx-6 gap-5 text-slate-700',
    heading: 'text-3xl',
    accent: 'font-semibold',
    field: 'p-2 px-4 border border-slate-200 rounded',
    phone: 'h-10.5 border border-slate-200 rounded',
    button: 'bg-slate-800 text-sm font-medium py-2.5 rounded-md hover:bg-slate-900 uppercase',
}

const AddressModal = ({ setShowAddressModal, onAdded, look = dialogLook }) => {

    const dispatch = useDispatch()

    const [address, setAddress] = useState({
        name: '',
        email: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: '',
        phone: ''
    })

    const handleAddressChange = (e) => {
        setAddress({
            ...address,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const saved = await api('/api/addresses', { method: 'POST', body: address })
        dispatch(addAddress(saved))
        onAdded?.(saved)
        setShowAddressModal(false)
    }

    return (
        <form onSubmit={e => toast.promise(handleSubmit(e), { loading: 'Adding Address...', success: 'Address added', error: (error) => error.message })} className={`fixed inset-0 z-50 backdrop-blur flex justify-center ${look.overlay}`}>
            <div className={`flex flex-col w-full ${look.box}`}>
                <h2 className={look.heading}>Add New <span className={look.accent}>Address</span></h2>
                <input name="name" onChange={handleAddressChange} value={address.name} className={`outline-none w-full ${look.field}`} type="text" placeholder="Enter your name *" required />
                <input name="email" onChange={handleAddressChange} value={address.email} className={`outline-none w-full ${look.field}`} type="email" placeholder="Email address *" required />
                <input name="street" onChange={handleAddressChange} value={address.street} className={`outline-none w-full ${look.field}`} type="text" placeholder="Street *" required />
                <div className="flex gap-4">
                    <input name="city" onChange={handleAddressChange} value={address.city} className={`outline-none w-full ${look.field}`} type="text" placeholder="City *" required />
                    <input name="state" onChange={handleAddressChange} value={address.state} className={`outline-none w-full ${look.field}`} type="text" placeholder="State *" required />
                </div>
                <div className="flex gap-4">
                    <input name="zip" onChange={handleAddressChange} value={address.zip} className={`outline-none w-full ${look.field}`} type="text" placeholder="Zip code *" required />
                    <input name="country" onChange={handleAddressChange} value={address.country} className={`outline-none w-full ${look.field}`} type="text" placeholder="Country *" required />
                </div>
                <PhoneInput name="phone" onChange={(phone) => setAddress({ ...address, phone })} value={address.phone} className={look.phone} placeholder="Phone *" required />
                <button className={`text-white active:scale-95 transition-all ${look.button}`}>Save address</button>
                <button type="button" aria-label="Close" onClick={() => setShowAddressModal(false)} className="absolute top-5 right-5 text-slate-500 hover:text-slate-700"><XIcon size={30} /></button>
            </div>
        </form>
    )
}

export default AddressModal