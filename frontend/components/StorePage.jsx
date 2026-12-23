'use client'
import Avatar from "@/components/Avatar"
import ProductCard from "@/components/ProductCard"
import ViewLocation from "@/components/ViewLocation"
import { offerLabel } from "@/lib/money"
import { recordVisit } from "@/lib/visits"
import { MailIcon, MapPinIcon, PhoneIcon, StarIcon, TagIcon } from "lucide-react"
import { useEffect } from "react"

export default function StorePage({ store }) {

    useEffect(() => recordVisit({ storeId: store.id }), [store.id])

    return (
        <div className="min-h-[70vh] mx-6">

            {/* Store Info Banner */}
            <div className="max-w-7xl mx-auto bg-slate-50 rounded-xl p-6 md:p-10 mt-6 flex flex-col md:flex-row items-center gap-6 shadow-xs">
                <Avatar src={store.logo} name={store.name} size={150} className="border-2 border-slate-100 rounded-md" />
                <div className="text-center md:text-left">
                    <h1 className="text-3xl font-semibold text-slate-800">{store.name}</h1>
                    <div className="flex items-center max-md:justify-center mt-2">
                        {Array(5).fill('').map((_, index) => (
                            <StarIcon key={index} size={14} className="text-transparent" fill={Math.round(store.rating.average) >= index + 1 ? "#00C950" : "#D1D5DB"} />
                        ))}
                        <p className="text-sm ml-3 text-slate-500">
                            {store.rating.count ? `${store.rating.average} from ${store.rating.count} ${store.rating.count === 1 ? 'review' : 'reviews'}` : 'No reviews yet'}
                        </p>
                    </div>
                    <p className="text-sm text-slate-600 mt-2 max-w-lg">{store.description}</p>
                    <div className="mt-4 space-y-2 text-sm text-slate-500">
                        <div className="flex items-center">
                            <MapPinIcon className="w-4 h-4 shrink-0 text-gray-500 mr-2" />
                            <span>{store.address}</span>
                        </div>
                        <div className="flex items-center">
                            <MailIcon className="w-4 h-4 shrink-0 text-gray-500 mr-2" />
                            <span>{store.email}</span>
                        </div>
                        <div className="flex items-center">
                            <PhoneIcon className="w-4 h-4 shrink-0 text-gray-500 mr-2" />
                            <span>{store.contact}</span>
                        </div>
                    </div>
                    <ViewLocation store={store} className="mt-5 rounded bg-slate-800 px-5 py-2 text-sm text-white transition hover:bg-slate-900 active:scale-95" />
                </div>
            </div>

            {/* Offers */}
            {store.offers.length > 0 && (
                <div className="max-w-7xl mx-auto mt-6 flex flex-wrap gap-3">
                    {store.offers.map((offer) => (
                        <p key={offer.id} className="flex items-center gap-2 bg-green-100 text-green-700 text-sm rounded-full px-5 py-2">
                            <TagIcon size={14} className="shrink-0" />
                            {offer.name}: {offerLabel(offer, store.currency)} {offer.productName || 'everything in store'}
                        </p>
                    ))}
                </div>
            )}

            {/* Products */}
            <div className="max-w-7xl mx-auto mb-40">
                <h1 className="text-2xl mt-12">Shop <span className="text-slate-800 font-medium">Products</span></h1>
                {store.products.length ? (
                    <div className="mt-5 grid grid-cols-2 sm:flex flex-wrap gap-6 xl:gap-12 mx-auto">
                        {store.products.map((product) => <ProductCard key={product.id} product={product} />)}
                    </div>
                ) : (
                    <p className="mt-5 text-slate-400">This store has no products yet</p>
                )}
            </div>
        </div>
    )
}
