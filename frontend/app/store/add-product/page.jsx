'use client'
import ProductForm from "@/components/store/ProductForm"
import { can } from "@/lib/permissions"
import { useRouter } from "next/navigation"

export default function StoreAddProduct() {

    const router = useRouter()
    const backToProducts = () => router.push('/store/manage-product')

    if (!can('products.write')) return <p className="py-20 text-center text-slate-400">You do not have access to this page</p>

    return <ProductForm onSaved={backToProducts} onCancel={backToProducts} />
}
