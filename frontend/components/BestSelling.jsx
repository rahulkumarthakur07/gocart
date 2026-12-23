'use client'
import Title from './Title'
import ProductRow from './ProductRow'
import { useSelector } from 'react-redux'

const BestSelling = () => {

    const displayQuantity = 8
    const products = useSelector(state => state.product.list)

    return (
        <div className='px-6 my-30 max-w-6xl mx-auto'>
            <Title title='Best Selling' description={`Showing ${products.length < displayQuantity ? products.length : displayQuantity} of ${products.length} products`} href='/shop' />
            <ProductRow products={products.slice().sort((a, b) => b.rating.length - a.rating.length).slice(0, displayQuantity)} />
        </div>
    )
}

export default BestSelling