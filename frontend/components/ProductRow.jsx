import ProductCard from './ProductCard'

// The product cards of a homepage section. Four fill the row; fewer stay next to each other
// instead of spreading over it.
const ProductRow = ({ products }) => (
    <div className={`mt-12 grid grid-cols-2 sm:flex flex-wrap gap-6 xl:gap-12 ${products.length < 4 ? 'sm:*:mx-0!' : ''}`}>
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
)

export default ProductRow
