'use client'
import { Suspense } from "react"
import ProductCard from "@/components/ProductCard"
import Link from "@/components/Link"
import { MoveLeftIcon } from "lucide-react"
import { useNavigate } from "@/lib/navigation"
import { useSearchParams } from "next/navigation"
import { useSelector } from "react-redux"
import Loading from "@/components/Loading"
import { categoriesOf } from "@/lib/categories"

 function ShopContent() {

    // get query params ?search=abc&category=abc
    const searchParams = useSearchParams()
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const navigate = useNavigate()

    const { list: products, status } = useSelector(state => state.product)

    const found = search
        ? products.filter(product =>
            product.name.toLowerCase().includes(search.toLowerCase())
        )
        : products;
    const filteredProducts = category ? found.filter(product => product.category === category) : found
    const categories = categoriesOf(products)

    // Changing the category keeps the search.
    const filterHref = (name) => {
        const query = new URLSearchParams({ ...(search && { search }), ...(name && { category: name }) }).toString()
        return query ? `/shop?${query}` : '/shop'
    }

    return (
        <div className="min-h-[70vh] mx-6">
            <div className=" max-w-7xl mx-auto">
                <h1 onClick={() => navigate('/shop')} className="text-2xl text-slate-500 my-6 flex items-center gap-2 cursor-pointer"> {(search || category) && <MoveLeftIcon size={20} />}  All <span className="text-slate-700 font-medium">Products</span></h1>
                {categories.length > 0 && (
                    <nav aria-label="Categories" className="flex flex-wrap gap-2 sm:gap-3 mb-8">
                        {[null, ...categories].map((name) => (
                            <Link key={name ?? ''} href={filterHref(name)} scroll={false} aria-current={category === name ? 'true' : undefined} className={`px-5 py-2 rounded-lg text-xs sm:text-sm active:scale-95 transition-all duration-300 ${category === name ? 'bg-slate-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-600 hover:text-white'}`}>
                                {name ?? 'All'}
                            </Link>
                        ))}
                    </nav>
                )}
                {!products.length && (status === 'loading' || status === 'idle') ? <Loading /> : !filteredProducts.length && (
                    <p className="my-32 text-center text-2xl sm:text-4xl font-semibold text-slate-400">{status === 'failed' ? 'Could not load products' : 'No products found'}</p>
                )}
                <div className="grid grid-cols-2 sm:flex flex-wrap gap-6 xl:gap-12 mx-auto mb-32">
                    {filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
                </div>
            </div>
        </div>
    )
}


export default function Shop() {
  return (
    <Suspense fallback={<div>Loading shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}