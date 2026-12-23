import { redirect } from "next/navigation"

// Old address of the form. Products opens the sidebar for a new product.
export default function StoreAddProduct() {
    redirect('/store/manage-product?add=1')
}
