'use client'
import { useEffect, useState } from "react"
import Link from "@/components/Link"
import Avatar from "@/components/Avatar"
import Title from "@/components/Title"
import { api } from "@/lib/api"

const FeaturedStores = ({ limit = 4 }) => {
    const [stores, setStores] = useState([])

    useEffect(() => {
        api('/api/stores').then(setStores).catch(() => setStores([]))
    }, [])

    if (!stores.length) return null

    const shown = stores.slice(0, limit)

    return (
        <div className='px-6 my-30 max-w-6xl mx-auto'>
            <Title title='Stores on Yetiwize' description={`Showing ${shown.length} of ${stores.length} stores`} href='/stores' />
            <div className='mt-12 grid gap-5 sm:grid-cols-2'>
                {shown.map((store) => (
                    <Link key={store.id} href={`/b/${store.slug}`} className='flex items-center gap-4 rounded-xl bg-slate-50 p-5 shadow-xs hover:bg-slate-100'>
                        <Avatar src={store.logo} name={store.name} size={72} className="border-2 border-slate-100 rounded-md" />
                        <div className='min-w-0'>
                            <p className='font-medium text-slate-800'>{store.name}</p>
                            <p className='mt-1 line-clamp-2 text-sm text-slate-500'>{store.description}</p>
                            <p className='mt-2 text-sm text-green-500'>View store</p>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export default FeaturedStores
