'use client'
import Avatar from "@/components/Avatar"
import ProductImage from "@/components/ProductImage"
import { Trash2Icon } from "lucide-react"
import Rating from "@/components/Rating"
import IconButton from "@/components/dashboard/IconButton"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { dateFilter, ratingFilter } from "@/lib/filters"
import { useList } from "@/lib/list"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Product', sort: 'product' },
    { label: 'Review', sort: 'rating', desc: true },
    { label: 'Customer', sort: 'customer', className: 'hidden md:table-cell' },
    { label: 'Date', sort: 'created', desc: true, className: 'hidden md:table-cell' },
    { label: 'Action' },
]
const filters = [ratingFilter, dateFilter]

export default function AdminReviews() {

    const list = useList('/api/admin/reviews', { sort: 'created', dir: 'desc' })

    const remove = (review) => {
        if (confirm(`Delete the review ${review.user.name} wrote about ${review.product.name}? It cannot be brought back.`)) notify(api(`/api/admin/reviews/${review.id}`, { method: 'DELETE' }), 'Deleting review...', 'Review deleted')
    }

    return (
        <TableCard
            list={list}
            noun="reviews"
            columns={columns}
            filters={filters}
            empty="No reviews yet"
            renderRow={(review) => (
                <tr key={review.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                            <ProductImage width={28} height={28} className="h-7 w-7 rounded-md object-cover" src={review.product.images[0]} />
                            <div>
                                <p className="font-medium text-slate-800">{review.product.name}</p>
                                <p className="text-xs text-slate-400">{review.product.store.name}</p>
                            </div>
                        </div>
                    </td>
                    <td className="px-4 py-3">
                        <Rating value={review.rating} />
                        <p className="mt-1 max-w-md break-words text-slate-600">{review.review}</p>
                    </td>
                    <td className="hidden md:table-cell px-4 py-3">
                        <div className="flex items-center gap-3">
                            <Avatar src={review.user.image} name={review.user.name} size={28} />
                            <div>
                                <p className="font-medium text-slate-800">{review.user.name}</p>
                                <p className="text-xs text-slate-400">{review.user.email}</p>
                            </div>
                        </div>
                    </td>
                    <td className="hidden md:table-cell whitespace-nowrap px-4 py-3">{new Date(review.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3"><IconButton icon={Trash2Icon} label={`Delete the review of ${review.user.name}`} danger onClick={() => remove(review)} /></td>
                </tr>
            )}
        />
    )
}
