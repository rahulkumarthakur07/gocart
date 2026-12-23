import { cache } from "react"
import { notFound } from "next/navigation"
import StorePage from "@/components/StorePage"
import StoreSite from "@/components/site/StoreSite"
import { api } from "@/lib/api"

export const dynamic = 'force-dynamic'

// Loaded on the server so a store that is not live returns a real 404.
const getStore = cache(async (slug) => {
    try {
        return await api(`/api/stores/${encodeURIComponent(slug)}`)
    } catch (error) {
        if (error.status === 404) return null
        throw error
    }
})

export async function generateMetadata({ params }) {
    const store = await getStore(decodeURIComponent((await params).slug))
    if (!store) return { title: 'Store not found - Yetiwize' }
    return { title: `${store.name} - Yetiwize`, description: store.description }
}

export default async function Page({ params }) {
    const store = await getStore(decodeURIComponent((await params).slug))
    if (!store) notFound()
    return store.site ? <StoreSite live store={store} page={store.site.page} /> : <StorePage store={store} />
}
