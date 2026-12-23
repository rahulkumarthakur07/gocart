'use client'
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import toast from "react-hot-toast"
import AddressModal from "@/components/AddressModal"
import Loading from "@/components/Loading"
import PageTitle from "@/components/PageTitle"
import { api } from "@/lib/api"
import { setAddresses } from "@/lib/features/address/addressSlice"
import { notify } from "@/lib/notify"

export default function Addresses() {

    const dispatch = useDispatch()
    const addresses = useSelector(state => state.address.list)
    const [loading, setLoading] = useState(true)
    const [showAddressModal, setShowAddressModal] = useState(false)

    useEffect(() => {
        api('/api/addresses')
            .then((list) => dispatch(setAddresses(list)))
            .catch((error) => toast.error(error.message))
            .finally(() => setLoading(false))
    }, [dispatch])

    const deleteAddress = async (address) => {
        if (!confirm('Delete this address?')) return
        const done = await notify(api(`/api/addresses/${address.id}`, { method: 'DELETE' }), 'Deleting address...', 'Address deleted')
        if (done) dispatch(setAddresses(addresses.filter((item) => item.id !== address.id)))
    }

    if (loading) return <Loading />

    return (
        <>
            <PageTitle heading="Addresses" text="Where we deliver your orders" linkText="Go to cart" path="/cart" />

            <button onClick={() => setShowAddressModal(true)} className="bg-slate-800 text-white text-sm px-6 py-2.5 rounded hover:bg-slate-900 active:scale-95 transition">Add Address</button>

            {addresses.length > 0 ? (
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {addresses.map((address) => (
                        <div key={address.id} className="flex flex-col rounded-lg border border-slate-200 p-5 text-sm text-slate-500 break-words">
                            <p className="text-base font-medium text-slate-800">{address.name}</p>
                            <p className="mt-2">{address.street}</p>
                            <p>{address.city}, {address.state}, {address.zip}</p>
                            <p>{address.country}</p>
                            <p className="mt-2">{address.phone}</p>
                            <p>{address.email}</p>
                            <button onClick={() => deleteAddress(address)} className="mt-4 w-fit text-red-500 hover:text-red-800 transition">Delete</button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="min-h-[40vh] flex items-center justify-center text-center text-slate-400">
                    <h1 className="text-2xl sm:text-4xl font-semibold">You have no saved addresses</h1>
                </div>
            )}

            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} />}
        </>
    )
}
