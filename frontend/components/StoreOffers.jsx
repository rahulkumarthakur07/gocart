'use client'
import Title from './Title'
import ProductCard from './ProductCard'
import { useSelector } from 'react-redux'

const StoreOffers = () => {
    const products = useSelector(state => state.product.list).filter((product) => product.offer)
    const displayQuantity = 4
    const shown = products.slice(0, displayQuantity)

    if (!products.length) return null

    return (
        <div className='px-6 my-30 max-w-6xl mx-auto'>
            <Title title='Store Offers' description={`Showing ${shown.length} of ${products.length} products on offer`} href='/shop' />
            <div className='mt-12 grid grid-cols-2 sm:flex flex-wrap gap-6 justify-between'>
                {shown.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </div>
    )
}

export default StoreOffers
