import { notFound } from "next/navigation"
import StorePage from "@/components/StorePage"
import StoreChat from "@/components/site/StoreChat"
import StoreSite from "@/components/site/StoreSite"
import { getStore } from "@/lib/store-page"

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
    const store = await getStore(decodeURIComponent((await params).slug))
    if (!store) return { title: 'Store not found - Yetiwize' }
    return { title: `${store.name} - Yetiwize`, description: store.description }
}

export default async function Page({ params }) {
    const store = await getStore(decodeURIComponent((await params).slug))
    if (!store) notFound()
    return (
        <>
            {store.site ? <StoreSite live store={store} page={store.site.page} /> : <StorePage store={store} />}
            <StoreChat chat={store.chat} />
        </>
    )
}
