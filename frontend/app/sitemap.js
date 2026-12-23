import { api } from "@/lib/api"
import { SITE_URL } from "@/lib/site-url"

// Built when it is asked for, so new products are in it.
export const dynamic = 'force-dynamic'

const pages = ['', '/shop', '/stores', '/pricing', '/create-store', '/return-policy', '/privacy', '/terms']

export default async function sitemap() {
    // Without the API the fixed pages are still worth listing.
    const { stores, products } = await api('/api/sitemap').catch(() => ({ stores: [], products: [] }))
    return [
        ...pages.map((path) => ({ url: SITE_URL + path })),
        ...stores.map(({ username, updatedAt }) => ({ url: `${SITE_URL}/b/${encodeURIComponent(username)}`, lastModified: updatedAt })),
        ...products.map(({ id, updatedAt }) => ({ url: `${SITE_URL}/product/${id}`, lastModified: updatedAt })),
    ]
}
