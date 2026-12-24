'use client'
import { useState } from "react"
import { MessageSquareIcon, StarIcon } from "lucide-react"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import Rating from "@/components/Rating"
import StatCards from "@/components/dashboard/StatCards"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { dateFilter, ratingFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { notify } from "@/lib/notify"
import { can } from "@/lib/permissions"

const columns = [
    { label: 'Product', sort: 'product' },
    { label: 'Review', sort: 'rating', desc: true, wide: true },
    { label: 'Customer', sort: 'customer', className: 'hidden md:table-cell' },
    { label: 'Date', sort: 'created', desc: true, className: 'hidden md:table-cell' },
]

export default function StoreReviews() {

    const list = useList('/api/vendor/reviews', { sort: 'created', dir: 'desc' })
    const { data, failed } = list
    // The reply being written: { id, text }, or null.
    const [draft, setDraft] = useState(null)
    const [saving, setSaving] = useState(false)

    if (!data) return failed ? <p className="py-20 text-center text-slate-400">{failed}</p> : <Loading />

    const saveReply = async (id, reply) => {
        setSaving(true)
        const saved = await notify(
            api(`/api/vendor/reviews/${id}`, { method: 'PATCH', body: { reply } }),
            'Saving reply...', reply ? 'Reply saved' : 'Reply removed',
        )
        setSaving(false)
        if (saved) setDraft(null)
    }

    const { average, reviews, products } = data
    const filters = [
        ratingFilter,
        { name: 'reply', label: 'Any reply', pills: 'All', options: [{ value: 'no', label: 'Not replied' }, { value: 'yes', label: 'Replied' }] },
        ...(products.length > 1 ? [{ name: 'product', label: 'Any product', options: products.map(({ id, name }) => ({ value: id, label: name })) }] : []),
        dateFilter,
    ]

    return (
        <div className="flex flex-col gap-6">
            <StatCards cards={[
                { title: 'Average Rating', value: reviews ? `${average.toFixed(1)} / 5` : '—', icon: StarIcon },
                { title: 'Total Reviews', value: reviews, icon: MessageSquareIcon },
            ]} />
            <TableCard
                list={list}
                noun="reviews"
                columns={columns}
                empty="No reviews yet"
                filters={filters}
                renderRow={(review) => (
                    <tr key={review.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <ProductImage width={28} height={28} className="h-7 w-7 rounded-md object-cover" src={review.product.images[0]} />
                                <p className="font-medium text-slate-800">{review.product.name}</p>
                            </div>
                        </td>
                        <td className="px-4 py-3">
                            <Rating value={review.rating} />
                            <p className="mt-1 max-w-md break-words text-slate-600">{review.review}</p>
                            {draft?.id === review.id ? (
                                <form onSubmit={(e) => { e.preventDefault(); saveReply(review.id, draft.text) }} className="mt-3 max-w-md">
                                    <textarea aria-label="Your reply" autoFocus rows={3} maxLength={1000} placeholder="Shoppers can read your reply *" value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-green-400" required />
                                    <div className="mt-2 flex gap-2">
                                        <button disabled={saving} className="rounded-lg bg-green-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-800 disabled:opacity-60">Save</button>
                                        <button type="button" onClick={() => setDraft(null)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200">Cancel</button>
                                    </div>
                                </form>
                            ) : (
                                <>
                                    {review.reply && <p className="mt-3 max-w-md break-words border-l-2 border-green-200 pl-3"><span className="font-medium text-slate-800">Your reply</span><br />{review.reply}</p>}
                                    {can('reviews.reply') && (
                                        <div className="mt-2 flex gap-2">
                                            <button onClick={() => setDraft({ id: review.id, text: review.reply || '' })} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200">{review.reply ? 'Edit reply' : 'Reply'}</button>
                                            {review.reply && <button disabled={saving} onClick={() => saveReply(review.id, '')} className="px-2 py-1.5 text-xs font-medium text-red-500 hover:text-red-800">Remove</button>}
                                        </div>
                                    )}
                                </>
                            )}
                        </td>
                        <td className="hidden md:table-cell px-4 py-3">
                            <div className="flex items-center gap-3">
                                <Avatar src={review.user.image} name={review.user.name} size={28} />
                                <p className="font-medium text-slate-800">{review.user.name}</p>
                            </div>
                        </td>
                        <td className="hidden md:table-cell whitespace-nowrap px-4 py-3">{new Date(review.createdAt).toLocaleDateString()}</td>
                    </tr>
                )}
            />
        </div>
    )
}
