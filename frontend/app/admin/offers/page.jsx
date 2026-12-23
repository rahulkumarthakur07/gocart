'use client'
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import Loading from "@/components/Loading"
import AdminTabs from "@/components/admin/AdminTabs"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { formatMoney, offerLabel } from "@/lib/money"
import { notify } from "@/lib/notify"
import { offerStatus } from "@/lib/offers"

const columns = [
    { label: 'Offer' },
    { label: 'Store' },
    { label: 'Discount' },
    { label: 'Orders', className: 'hidden md:table-cell' },
    { label: 'Discount given', className: 'hidden md:table-cell' },
    { label: 'Status' },
    { label: 'Action' },
]

export default function AdminOffers() {

    const [offers, setOffers] = useState(null)

    useEffect(() => {
        api('/api/admin/offers').then(setOffers).catch((error) => { toast.error(error.message); setOffers([]) })
    }, [])

    const pause = async (offer) => {
        const saved = await notify(api(`/api/admin/offers/${offer.id}/pause`, { method: 'POST' }), 'Pausing offer...', 'Offer paused')
        if (saved) setOffers((current) => current.map((item) => item.id === offer.id ? { ...item, isActive: false, isLive: false } : item))
    }

    if (!offers) return <Loading />

    return (
        <>
            <AdminTabs group="Products" />
            <p className="mb-4 text-sm text-slate-500">Offers of 50% or more are marked for review.</p>
            <TableCard
                items={offers}
                noun="offers"
                columns={columns}
                empty="No offers yet"
                searchText={(offer) => [offer.name, offer.store.name, offer.product?.name].join(' ')}
                renderRow={(offer) => (
                    <tr key={offer.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <p className="font-medium text-slate-800">{offer.name}</p>
                            <p className="text-xs text-slate-400">{offer.product?.name || 'Whole store'}</p>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{offer.store.name}</td>
                        <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                                <span className="whitespace-nowrap rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">{offerLabel(offer, offer.currency)}</span>
                                {offer.needsReview && <StatusPill value="Review" tone="pending" />}
                            </div>
                        </td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{offer.usedCount}{offer.maxUses ? ` / ${offer.maxUses}` : ''}</td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{formatMoney(offer.discountGiven, offer.currency)}</td>
                        <td className="px-4 py-3"><StatusPill value={offerStatus(offer)} /></td>
                        <td className="px-4 py-3">
                            {offer.isActive && <button onClick={() => pause(offer)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200">Pause</button>}
                        </td>
                    </tr>
                )}
            />
        </>
    )
}
