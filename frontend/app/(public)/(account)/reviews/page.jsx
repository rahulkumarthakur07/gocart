'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"
import PageTitle from "@/components/PageTitle"
import ProductImage from "@/components/ProductImage"
import Rating from "@/components/Rating"
import { api } from "@/lib/api"

export default function Reviews() {

    const [reviews, setReviews] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api('/api/ratings/me')
            .then(setReviews)
            .catch((error) => toast.error(error.message))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <Loading />

    return (
        <>
            <PageTitle heading="My Reviews" text="Rate products once they are delivered" linkText="Go to orders" path="/orders" />

            {reviews.length > 0 ? (
                <div className="max-w-3xl divide-y divide-slate-200">
                    {reviews.map((review) => (
                        <div key={review.id} className="flex gap-4 py-6 text-sm text-slate-500">
                            <div className="w-20 h-20 shrink-0 bg-slate-100 flex items-center justify-center rounded-md">
                                <ProductImage className="h-14 w-auto" src={review.product.images[0]} width={50} height={50} />
                            </div>
                            <div className="min-w-0">
                                <Link href={`/product/${review.product.id}`} className="text-base font-medium text-slate-600 hover:text-slate-800">{review.product.name}</Link>
                                <Rating value={review.rating} />
                                <p className="mt-2 break-words">{review.review}</p>
                                <p className="mt-2 text-xs text-slate-400">{new Date(review.createdAt).toDateString()}</p>
                                {review.reply && (
                                    <div className="mt-3 border-l-2 border-green-300 pl-4">
                                        <p className="font-medium text-slate-600">Reply from the store</p>
                                        <p className="mt-1 break-words">{review.reply}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="min-h-[40vh] flex items-center justify-center text-center text-slate-400">
                    <h1 className="text-2xl sm:text-4xl font-semibold">You have no reviews</h1>
                </div>
            )}
        </>
    )
}
