'use client'
import { dummyStoreDashboardData } from "@/assets/assets"
import DashboardPagination, { paginate } from "@/components/dashboard/DashboardPagination"
import Loading from "@/components/Loading"
import { CircleDollarSignIcon, ShoppingBasketIcon, StarIcon, TagsIcon } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function Dashboard() {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '$'

    const router = useRouter()

    const [loading, setLoading] = useState(true)
    const [page, setPage] = useState(1)
    const [dashboardData, setDashboardData] = useState({
        totalProducts: 0,
        totalEarnings: 0,
        totalOrders: 0,
        ratings: [],
    })

    const dashboardCardsData = [
        { title: 'Total Products', value: dashboardData.totalProducts, icon: ShoppingBasketIcon },
        { title: 'Total Earnings', value: currency + dashboardData.totalEarnings, icon: CircleDollarSignIcon },
        { title: 'Total Orders', value: dashboardData.totalOrders, icon: TagsIcon },
        { title: 'Total Ratings', value: dashboardData.ratings.length, icon: StarIcon },
    ]

    const fetchDashboardData = async () => {
        setDashboardData(dummyStoreDashboardData)
        setLoading(false)
    }

    useEffect(() => {
        fetchDashboardData()
    }, [])

    if (loading) return <Loading />

    const paged = paginate(dashboardData.ratings, page, 5)

    return (
        <div className="text-slate-500">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {
                    dashboardCardsData.map((card, index) => (
                        <div key={index} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                            <div className="flex flex-col gap-2">
                                <p className="text-sm text-slate-500">{card.title}</p>
                                <b className="text-2xl font-semibold text-slate-800">{card.value}</b>
                            </div>
                            <card.icon size={18} className="h-10 w-10 rounded-lg bg-violet-50 p-2.5 text-violet-600" />
                        </div>
                    ))
                }
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-slate-100">
                <div className="border-b border-slate-100 px-4 py-3">
                    <h2 className="text-sm font-medium text-slate-800">Total Reviews</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-slate-50/80 text-slate-500">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium">Customer</th>
                                <th className="hidden px-4 py-3 text-left font-medium md:table-cell">Review</th>
                                <th className="hidden px-4 py-3 text-left font-medium lg:table-cell">Product</th>
                                <th className="px-4 py-3 text-left font-medium">Rating</th>
                                <th className="px-4 py-3 text-left font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paged.items.map((review) => (
                                <tr key={review.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <Image src={review.user.image} alt="" className="h-8 w-8 rounded-full object-cover" width={32} height={32} />
                                            <div>
                                                <p className="font-medium text-slate-800">{review.user.name}</p>
                                                <p className="text-xs text-slate-400">{new Date(review.createdAt).toDateString()}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="hidden max-w-xs px-4 py-3 text-slate-600 md:table-cell">
                                        <p className="line-clamp-2">{review.review}</p>
                                    </td>
                                    <td className="hidden px-4 py-3 lg:table-cell">
                                        <p className="font-medium text-slate-800">{review.product?.name}</p>
                                        <p className="text-xs text-slate-400">{review.product?.category}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center">
                                            {Array(5).fill('').map((_, index) => (
                                                <StarIcon key={index} size={14} className='text-transparent' fill={review.rating >= index + 1 ? "#00C950" : "#D1D5DB"} />
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <button onClick={() => router.push(`/product/${review.product.id}`)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-200">View Product</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <DashboardPagination page={paged.page} pageCount={paged.pageCount} onPage={setPage} />
            </div>
        </div>
    )
}
