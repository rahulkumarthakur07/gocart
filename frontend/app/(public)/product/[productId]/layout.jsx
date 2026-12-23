import { api } from "@/lib/api"
import { imageUrl } from "@/lib/images"

// What search engines and shared links show. The page itself loads in the browser.
export async function generateMetadata({ params }) {
    const { productId } = await params
    const product = await api(`/api/products/${encodeURIComponent(productId)}`).catch(() => null)
    if (!product) return { title: 'Product - Yetiwize' }
    const title = `${product.name} - ${product.store.name} - Yetiwize`
    const description = product.description.replace(/\s+/g, ' ').slice(0, 160)
    return {
        title,
        description,
        alternates: { canonical: `/product/${product.id}` },
        openGraph: { title, description, images: product.images.slice(0, 1).map(imageUrl) },
    }
}

export default function ProductLayout({ children }) {
    return children
}
