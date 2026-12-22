'use client'
import { useEffect, useMemo, useState } from "react"
import { toast } from "react-hot-toast"
import Image from "next/image"
import Loading from "@/components/Loading"
import { productDummyData } from "@/assets/assets"
import DashboardPagination, { paginate } from "@/components/dashboard/DashboardPagination"
import StatusPill from "@/components/dashboard/StatusPill"
import { Package, Search } from "lucide-react"

export default function StoreManageProducts() {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '$'

    const [loading, setLoading] = useState(true)
    const [products, setProducts] = useState([])
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)

    const fetchProducts = async () => {
        setProducts(productDummyData)
        setLoading(false)
    }

    const toggleStock = async (productId) => {
        // Logic to toggle the stock of a product


    }

    useEffect(() => {
            fetchProducts()
    }, [])

    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase()
        if (!term) return products
        return products.filter((product) =>
            [product.name, product.category, product.description].some((value) => String(value || '').toLowerCase().includes(term))
        )
    }, [products, query])

    const paged = paginate(filtered, page, 8)

    if (loading) return <Loading />

    return (
        <div className="overflow-hidden rounded-xl border border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                <p className="text-sm text-slate-500">{filtered.length} products</p>
                <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-400">
                    <Search size={16} />
                    <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} placeholder="Search" className="bg-transparent text-slate-700 outline-none" />
                </label>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="bg-slate-50/80 text-slate-500">
                        <tr>
                            <th className="px-4 py-3 text-left font-medium"><span className="inline-flex items-center gap-2"><Package size={14} /> Product</span></th>
                            <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Category</th>
                            <th className="px-4 py-3 text-left font-medium hidden md:table-cell">MRP</th>
                            <th className="px-4 py-3 text-left font-medium">Price</th>
                            <th className="px-4 py-3 text-left font-medium">Status</th>
                            <th className="px-4 py-3 text-left font-medium">Stock</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paged.items.map((product) => (
                            <tr key={product.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <Image width={28} height={28} className='h-7 w-7 rounded-md object-cover' src={product.images[0]} alt="" />
                                        <span className="font-medium text-slate-800">{product.name}</span>
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-slate-600 hidden md:table-cell">{product.category}</td>
                                <td className="px-4 py-3 hidden md:table-cell text-slate-600">{currency} {product.mrp.toLocaleString()}</td>
                                <td className="px-4 py-3 font-medium text-slate-800">{currency} {product.price.toLocaleString()}</td>
                                <td className="px-4 py-3"><StatusPill value={product.inStock ? 'Active' : 'Inactive'} /></td>
                                <td className="px-4 py-3">
                                    <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
                                        <input type="checkbox" className="sr-only peer" onChange={() => toast.promise(toggleStock(product.id), { loading: "Updating data..." })} checked={product.inStock} />
                                        <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                                        <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4"></span>
                                    </label>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <DashboardPagination page={paged.page} pageCount={paged.pageCount} onPage={setPage} />
        </div>
    )
}
