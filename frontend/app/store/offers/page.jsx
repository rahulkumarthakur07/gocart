'use client'
import { useEffect, useState } from "react"
import { format } from "date-fns"
import { PauseIcon, PencilIcon, PlayIcon, Trash2Icon } from "lucide-react"
import { toast } from "react-hot-toast"
import Loading from "@/components/Loading"
import OfferDrawer from "@/components/store/OfferDrawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { offerLabel } from "@/lib/money"
import { notify } from "@/lib/notify"
import { offerStatus } from "@/lib/offers"

const columns = [
    { label: 'Offer' },
    { label: 'Discount' },
    { label: 'Applies to', className: 'hidden md:table-cell' },
    { label: 'Dates', className: 'hidden lg:table-cell' },
    { label: 'Used', className: 'hidden md:table-cell' },
    { label: 'Status' },
    { label: 'Action' },
]
const day = (date) => format(date, 'yyyy-MM-dd')

export default function StoreOffers() {

    const [offers, setOffers] = useState(null)
    const [products, setProducts] = useState([])
    const [currency, setCurrency] = useState(null)
    // The offer in the sidebar: one of the list, 'new', or null.
    const [open, setOpen] = useState(null)

    useEffect(() => {
        Promise.all([api('/api/vendor/offers'), api('/api/vendor/products'), api('/api/vendor/currency')])
            .then(([offerList, productList, storeCurrency]) => { setOffers(offerList); setProducts(productList); setCurrency(storeCurrency) })
            .catch((error) => { toast.error(error.message); setOffers([]) })
    }, [])

    const replace = (saved) => setOffers((current) => current.map((item) => item.id === saved.id ? saved : item))

    const onSaved = (saved) => {
        if (open === 'new') setOffers((current) => [saved, ...current])
        else replace(saved)
        setOpen(null)
    }

    const toggleActive = async (offer) => {
        const saved = await notify(
            api(`/api/vendor/offers/${offer.id}`, { method: 'PATCH', body: { isActive: !offer.isActive } }),
            'Updating data...', offer.isActive ? 'Offer paused' : 'Offer resumed',
        )
        if (saved) replace(saved)
    }

    const deleteOffer = async (offer) => {
        if (!confirm(`Delete ${offer.name}?`)) return
        const done = await notify(api(`/api/vendor/offers/${offer.id}`, { method: 'DELETE' }), 'Deleting offer...', 'Offer deleted')
        if (done) setOffers((current) => current.filter((item) => item.id !== offer.id))
    }

    if (!offers) return <Loading />

    return (
        <>
            <TableCard
                items={offers}
                noun="offers"
                columns={columns}
                empty="No offers yet"
                action={<button onClick={() => setOpen('new')} className="whitespace-nowrap rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Add Offer</button>}
                searchText={(offer) => [offer.name, offer.product?.name || 'whole store'].join(' ')}
                renderRow={(offer) => (
                    <tr key={offer.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-800">{offer.name}</td>
                        <td className="px-4 py-3"><span className="whitespace-nowrap rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">{offerLabel(offer, offer.currency)}</span></td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{offer.product?.name || 'Whole store'}</td>
                        <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{day(offer.startsAt)} to {day(offer.endsAt)}</td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{offer.usedCount}{offer.maxUses ? ` / ${offer.maxUses}` : ''}</td>
                        <td className="px-4 py-3"><StatusPill value={offerStatus(offer)} /></td>
                        <td className="px-4 py-3">
                            <div className="flex">
                                <IconButton icon={PencilIcon} label={`Edit ${offer.name}`} onClick={() => setOpen(offer)} />
                                <IconButton icon={offer.isActive ? PauseIcon : PlayIcon} label={`${offer.isActive ? 'Pause' : 'Resume'} ${offer.name}`} onClick={() => toggleActive(offer)} />
                                <IconButton icon={Trash2Icon} label={`Delete ${offer.name}`} danger onClick={() => deleteOffer(offer)} />
                            </div>
                        </td>
                    </tr>
                )}
            />
            {open && <OfferDrawer offer={open === 'new' ? null : open} products={products} currency={currency} onClose={() => setOpen(null)} onSaved={onSaved} />}
        </>
    )
}
