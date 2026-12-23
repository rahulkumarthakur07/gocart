'use client'
import { useEffect, useState } from "react"
import { MessageSquareIcon, StarIcon } from "lucide-react"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import Rating from "@/components/Rating"
import StatCards from "@/components/dashboard/StatCards"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"

const columns = [
    { label: 'Product' },
    { label: 'Review' },
    { label: 'Customer', className: 'hidden md:table-cell' },
    { label: 'Date', className: 'hidden md:table-cell' },
]

export default function StoreReviews() {

    const [reviews, setReviews] = useState(null)
    const [failed, setFailed] = useState('')

    useEffect(() => {
        api('/api/vendor/reviews').then(setReviews).catch((error) => setFailed(error.message))
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!reviews) return <Loading />

    const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length

    return (
        <div className="flex flex-col gap-6">
            <StatCards cards={[
                { title: 'Average Rating', value: reviews.length ? `${average.toFixed(1)} / 5` : '—', icon: StarIcon },
                { title: 'Total Reviews', value: reviews.length, icon: MessageSquareIcon },
            ]} />
            <TableCard
                items={reviews}
                noun="reviews"
                columns={columns}
                empty="No reviews found"
                searchText={(review) => [review.product.name, review.user.name, review.review].join(' ')}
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
