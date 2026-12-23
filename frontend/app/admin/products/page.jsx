'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import { toast } from "react-hot-toast"
import Loading from "@/components/Loading"
import ProductImage from "@/components/ProductImage"
import AdminTabs from "@/components/admin/AdminTabs"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { formatMoney } from "@/lib/money"

const columns = [
    { label: 'Product' },
    { label: 'Store' },
    { label: 'Category', className: 'hidden md:table-cell' },
    { label: 'Price' },
    { label: 'Quantity', className: 'hidden md:table-cell' },
    { label: 'Stock', className: 'hidden md:table-cell' },
    { label: 'Status' },
]

const productStatus = (product) => {
    if (product.isLive) return 'Live'
    return product.published ? 'Store not live' : 'Unpublished'
}

export default function AdminProducts() {

    const [products, setProducts] = useState(null)

    useEffect(() => {
        api('/api/admin/products').then(setProducts).catch((error) => { toast.error(error.message); setProducts([]) })
    }, [])

    if (!products) return <Loading />

    return (
        <>
            <AdminTabs group="Products" />
            <TableCard
                items={products}
                noun="products"
                columns={columns}
                empty="No products yet"
                searchText={(product) => [product.name, product.store.name, product.category, product.sku].join(' ')}
                renderRow={(product) => (
                    <tr key={product.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <ProductImage width={28} height={28} className="h-7 w-7 rounded-md object-cover" src={product.images[0]} />
                                {product.isLive
                                    ? <Link href={`/product/${product.id}`} className="font-medium text-slate-800 hover:text-green-700">{product.name}</Link>
                                    : <span className="font-medium text-slate-800">{product.name}</span>}
                            </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{product.store.name}</td>
                        <td className="hidden md:table-cell px-4 py-3 text-slate-600">{product.category}</td>
                        <td className="px-4 py-3 font-medium text-slate-800">{formatMoney(product.price, product.currency)}</td>
                        <td className="hidden md:table-cell px-4 py-3 text-slate-800">{product.quantity}</td>
                        <td className="hidden md:table-cell px-4 py-3"><StatusPill value={product.quantity === 0 ? 'Out of stock' : product.lowStock ? 'Low stock' : 'In stock'} /></td>
                        <td className="px-4 py-3"><StatusPill value={productStatus(product)} tone={product.isLive ? 'active' : 'inactive'} /></td>
                    </tr>
                )}
            />
        </>
    )
}
