'use client'
import { StarIcon } from 'lucide-react'
import Link from '@/components/Link'
import React from 'react'
import { formatMoney, offerLabel } from '@/lib/money'
import ProductImage from './ProductImage'

// `compact` fills its place in a dense grid.
const ProductCard = ({ product, compact }) => {

    // calculate the average rating of the product
    const rating = product.rating.length ? Math.round(product.rating.reduce((acc, curr) => acc + curr.rating, 0) / product.rating.length) : 0;

    return (
        <Link href={`/product/${product.id}`} className={`group ${compact ? '' : 'max-xl:mx-auto'}`}>
            <div className={`relative bg-[#F5F5F5] h-40 rounded-lg flex items-center justify-center ${compact ? '' : 'sm:w-60 sm:h-68'}`}>
                <ProductImage width={500} height={500} className={`max-h-30 ${compact ? '' : 'sm:max-h-40'} w-auto group-hover:scale-115 transition duration-300 ${product.inStock ? '' : 'opacity-50'}`} src={product.images[0]} />
                {!product.inStock ? (
                    <span className='absolute top-2 left-2 bg-slate-500 text-white text-xs px-3 py-0.5 rounded-full'>Out of stock</span>
                ) : product.offer && (
                    <span className='absolute top-2 left-2 bg-green-500 text-white text-xs px-3 py-0.5 rounded-full'>{offerLabel(product.offer, product.currency)}</span>
                )}
            </div>
            <div className='flex justify-between gap-3 text-sm text-slate-800 pt-2 max-w-60'>
                <div>
                    <p>{product.name}</p>
                    <div className='flex'>
                        {Array(5).fill('').map((_, index) => (
                            <StarIcon key={index} size={14} className='text-transparent mt-0.5' fill={rating >= index + 1 ? "#00C950" : "#D1D5DB"} />
                        ))}
                    </div>
                </div>
                <div className='text-right'>
                    <p>{formatMoney(product.price, product.currency)}</p>
                    {product.offer && <p className='text-xs text-slate-500 line-through'>{formatMoney(product.basePrice, product.currency)}</p>}
                </div>
            </div>
        </Link>
    )
}

export default ProductCard