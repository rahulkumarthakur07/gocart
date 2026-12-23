'use client'
import { ArrowRight, StarIcon } from "lucide-react"
import Link from "@/components/Link"
import { useState } from "react"
import Avatar from "./Avatar"

const detailLabels = [
    ['brand', 'Brand'], ['material', 'Material'], ['weight', 'Weight'],
    ['dimensions', 'Dimensions'], ['care', 'Care'], ['inTheBox', "What's in the box"],
]

const ProductDescription = ({ product }) => {

    const [selectedTab, setSelectedTab] = useState('Description')
    const facts = detailLabels.filter(([key]) => product.details?.[key])

    return (
        <div className="my-18 text-sm text-slate-600">

            {/* Tabs */}
            <div className="flex border-b border-slate-200 mb-6 max-w-2xl">
                {['Description', 'Reviews'].map((tab, index) => (
                    <button className={`${tab === selectedTab ? 'border-b-[1.5px] font-semibold' : 'text-slate-400'} px-3 py-2 font-medium`} key={index} onClick={() => setSelectedTab(tab)}>
                        {tab}
                    </button>
                ))}
            </div>

            {/* Description */}
            {selectedTab === "Description" && (
                <>
                    <p className="max-w-xl">{product.description}</p>
                    {facts.length > 0 && (
                        <dl className="mt-8 max-w-xl divide-y divide-slate-200 border-y border-slate-200">
                            {facts.map(([key, label]) => (
                                <div key={key} className="flex gap-6 py-3">
                                    <dt className="w-32 shrink-0 text-slate-400">{label}</dt>
                                    <dd className="min-w-0 break-words text-slate-800">{product.details[key]}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </>
            )}

            {/* Reviews */}
            {selectedTab === "Reviews" && (
                <div className="flex flex-col gap-3 mt-14">
                    {!product.rating.length && <p className="text-slate-400">No reviews yet</p>}
                    {product.rating.map((item,index) => (
                        <div key={index} className="flex gap-5 mb-10">
                            <Avatar src={item.user.image} name={item.user.name} size={40} />
                            <div>
                                <div className="flex items-center" >
                                    {Array(5).fill('').map((_, index) => (
                                        <StarIcon key={index} size={18} className='text-transparent mt-0.5' fill={item.rating >= index + 1 ? "#00C950" : "#D1D5DB"} />
                                    ))}
                                </div>
                                <p className="text-sm max-w-lg my-4">{item.review}</p>
                                <p className="font-medium text-slate-800">{item.user.name}</p>
                                <p className="mt-3 font-light">{new Date(item.createdAt).toDateString()}</p>
                                {item.reply && (
                                    <div className="mt-4 max-w-lg border-l-2 border-green-300 pl-4">
                                        <p className="font-medium text-slate-800">Reply from {product.store.name}</p>
                                        <p className="mt-1 break-words">{item.reply}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Store Page */}
            <div className="flex gap-3 mt-14">
                <Avatar src={product.store.logo} name={product.store.name} size={44} className="rounded-full ring ring-slate-400" />
                <div>
                    <p className="font-medium text-slate-600">Product by {product.store.name}</p>
                    <Link href={`/b/${product.store.slug}`} className="flex items-center gap-1.5 text-green-500"> view store <ArrowRight size={14} /></Link>
                </div>
            </div>
        </div>
    )
}

export default ProductDescription