'use client'
import ProductForm from "@/components/store/ProductForm"
import { useRouter } from "next/navigation"

export default function StoreAddProduct() {

    const router = useRouter()
    const backToProducts = () => router.push('/store/manage-product')

    return <ProductForm onSaved={backToProducts} onCancel={backToProducts} />
}
