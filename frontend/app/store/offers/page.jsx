'use client'
import { useState } from "react"
import { format } from "date-fns"
import { PauseIcon, PencilIcon, PlayIcon, Trash2Icon } from "lucide-react"
import OfferDrawer from "@/components/store/OfferDrawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { offerFilters } from "@/lib/filters"
import { useList } from "@/lib/list"
import { useLoaded } from "@/lib/loaded"
import { offerLabel } from "@/lib/money"
import { notify } from "@/lib/notify"
import { offerStatus } from "@/lib/offers"

const columns = [
    { label: 'Offer', sort: 'name' },
    { label: 'Discount' },
    { label: 'Applies to', className: 'hidden md:table-cell' },
    { label: 'Dates', sort: 'ends', className: 'hidden lg:table-cell' },
    { label: 'Used', sort: 'used', desc: true, className: 'hidden md:table-cell' },
    { label: 'Status' },
    { label: 'Action' },
]
const filters = [
    { ...offerFilters[0], pills: 'All' },
    ...offerFilters.slice(1),
    { name: 'scope', label: 'Applies to anything', options: [{ value: 'store', label: 'Whole store' }, { value: 'product', label: 'One product' }] },
]
const day = (date) => format(date, 'yyyy-MM-dd')

export default function StoreOffers() {

    const list = useList('/api/vendor/offers', { sort: 'created', dir: 'desc' })
    // The offer in the sidebar: one of the list, 'new', or null.
    const [open, setOpen] = useState(null)

    // The sidebar needs these; the list does not.
    const { data: products } = useLoaded(open && '/api/vendor/products?names=1')
    const { data: currency } = useLoaded(open && '/api/vendor/currency')

    const toggleActive = async (offer) => {
        await notify(
            api(`/api/vendor/offers/${offer.id}`, { method: 'PATCH', body: { isActive: !offer.isActive } }),
            'Updating data...', offer.isActive ? 'Offer paused' : 'Offer resumed',
        )
    }

    const deleteOffer = async (offer) => {
        if (!confirm(`Delete ${offer.name}?`)) return
        await notify(api(`/api/vendor/offers/${offer.id}`, { method: 'DELETE' }), 'Deleting offer...', 'Offer deleted')
    }

    return (
        <>
            <TableCard
                fill
                list={list}
                filters={filters}
                noun="offers"
                columns={columns}
                empty="No offers yet"
                action={<button onClick={() => setOpen('new')} className="whitespace-nowrap rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">Add Offer</button>}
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
            {open && <OfferDrawer offer={open === 'new' ? null : open} products={products || []} currency={currency} onClose={() => setOpen(null)} onSaved={() => setOpen(null)} />}
        </>
    )
}
