'use client'
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import Rating from "@/components/Rating"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"

const columns = [
    { label: 'Product' },
    { label: 'Review' },
    { label: 'Customer', className: 'hidden md:table-cell' },
    { label: 'Date', className: 'hidden md:table-cell' },
]

export default function AdminReviews() {

    const [reviews, setReviews] = useState(null)

    useEffect(() => {
        api('/api/admin/reviews').then(setReviews).catch((error) => { toast.error(error.message); setReviews([]) })
    }, [])

    if (!reviews) return <Loading />

    return (
        <TableCard
            items={reviews}
            noun="reviews"
            columns={columns}
            empty="No reviews yet"
            searchText={(review) => [review.product.name, review.product.store.name, review.user.name, review.user.email, review.review].join(' ')}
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
                </tr>
            )}
        />
    )
}
