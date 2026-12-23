'use client'
import AdminTabs from "@/components/admin/AdminTabs"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { offerFilters } from "@/lib/filters"
import { useList } from "@/lib/list"
import { formatMoney, offerLabel } from "@/lib/money"
import { notify } from "@/lib/notify"
import { offerStatus } from "@/lib/offers"

const columns = [
    { label: 'Offer', sort: 'name' },
    { label: 'Store', sort: 'store' },
    { label: 'Discount' },
    { label: 'Orders', sort: 'used', desc: true, className: 'hidden md:table-cell' },
    { label: 'Discount given', className: 'hidden md:table-cell' },
    { label: 'Status' },
    { label: 'Action' },
]
const filters = [...offerFilters, { name: 'review', label: 'Any discount', options: [{ value: 'yes', label: 'Needs review' }] }]

export default function AdminOffers() {

    const list = useList('/api/admin/offers', { sort: 'created', dir: 'desc' })

    const pause = (offer) => notify(api(`/api/admin/offers/${offer.id}/pause`, { method: 'POST' }), 'Pausing offer...', 'Offer paused')

    return (
        <>
            <AdminTabs group="Products" />
            <p className="mb-4 text-sm text-slate-500">Offers of 50% or more are marked for review.</p>
            <TableCard
                list={list}
                noun="offers"
                columns={columns}
                filters={filters}
                empty="No offers yet"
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
