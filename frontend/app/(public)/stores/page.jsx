'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import Avatar from "@/components/Avatar"
import Loading from "@/components/Loading"
import { api } from "@/lib/api"

export default function StoresPage() {
    const [stores, setStores] = useState(null)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        api('/api/stores').then(setStores).catch(() => { setFailed(true); setStores([]) })
    }, [])

    if (!stores) return <Loading />

    return (
        <div className="min-h-[70vh] mx-6">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-2xl text-slate-500 my-6">All <span className="text-slate-700 font-medium">Stores</span></h1>
                {!stores.length && (
                    <p className="my-32 text-center text-2xl sm:text-4xl font-semibold text-slate-400">{failed ? 'Could not load stores' : 'No stores yet'}</p>
                )}
                <div className="mb-32 grid gap-5 sm:grid-cols-2">
                    {stores.map((store) => (
                        <Link key={store.id} href={`/b/${store.slug}`} className="flex items-center gap-4 rounded-xl bg-slate-50 p-5 shadow-xs hover:bg-slate-100">
                            <Avatar src={store.logo} name={store.name} size={72} className="border-2 border-slate-100 rounded-md" />
                            <div className="min-w-0">
                                <p className="font-medium text-slate-800">{store.name}</p>
                                <p className="mt-1 line-clamp-2 text-sm text-slate-500">{store.description}</p>
                                <p className="mt-2 text-sm text-green-500">View store</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
