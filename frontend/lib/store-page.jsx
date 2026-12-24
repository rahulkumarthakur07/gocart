import { cache } from "react"
import { notFound, redirect } from "next/navigation"
import StoreChat from "@/components/site/StoreChat"
import StoreSite from "@/components/site/StoreSite"
import { api } from "@/lib/api"
import { isDesigned } from "@/lib/site-design"

// Loaded on the server so a store that is not live returns a real 404.
export const getStore = cache(async (slug) => {
    try {
        return await api(`/api/stores/${encodeURIComponent(slug)}`)
    } catch (error) {
        if (error.status === 404) return null
        throw error
    }
})

// The pages a store with a theme has besides its home page. A designed page has product pages only.
// Other stores use the marketplace's: `fallback` says which.
export function themedPage(name, title, fallback) {
    const load = async (params) => {
        const { slug, productId } = await params
        const store = await getStore(decodeURIComponent(slug))
        return { store, productId, product: store?.products.find(({ id }) => id === productId) }
    }
    return {
        generateMetadata: async ({ params }) => {
            const { store, product } = await load(params)
            if (!store) return { title: 'Store not found - Yetiwize' }
            return { title: `${product?.name || title} - ${store.name} - Yetiwize`, description: product?.description || store.description }
        },
        Page: async ({ params }) => {
            const { store, productId, product } = await load(params)
            if (!store) notFound()
            const page = store.site?.page
            if (!page?.theme && !(name === 'product' && isDesigned(page))) redirect(fallback(store, productId))
            if (name === 'product' && !product) notFound()
            return (
                <>
                    <StoreSite live store={store} page={store.site.page} view={{ name, id: productId }} />
                    <StoreChat chat={store.chat} product={product && { name: product.name }} />
                </>
            )
        },
    }
}
