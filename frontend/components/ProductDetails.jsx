'use client'

import { addToCart } from "@/lib/features/cart/cartSlice";
import { StarIcon, TagIcon, EarthIcon, CreditCardIcon, UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Counter from "./Counter";
import ProductImage from "./ProductImage";
import { formatMoney, offerLabel } from "@/lib/money";
import { useDispatch, useSelector } from "react-redux";

const ProductDetails = ({ product }) => {

    const productId = product.id;

    const cart = useSelector(state => state.cart.cartItems);
    const dispatch = useDispatch();

    const router = useRouter()

    const [mainImage, setMainImage] = useState(product.images[0]);

    const addToCartHandler = () => {
        dispatch(addToCart({ productId }))
    }

    const averageRating = product.rating.length ? product.rating.reduce((acc, item) => acc + item.rating, 0) / product.rating.length : 0;
    
    return (
        <div className="flex max-lg:flex-col gap-12">
            <div className="flex max-sm:flex-col-reverse gap-3">
                <div className="flex sm:flex-col gap-3">
                    {product.images.map((image, index) => (
                        <div key={index} onClick={() => setMainImage(product.images[index])} className="bg-slate-100 flex items-center justify-center size-26 rounded-lg group cursor-pointer">
                            <ProductImage src={image} className="group-hover:scale-103 group-active:scale-95 transition" width={45} height={45} />
                        </div>
                    ))}
                </div>
                <div className="flex justify-center items-center h-100 sm:size-113 bg-slate-100 rounded-lg ">
                    <ProductImage src={mainImage} width={250} height={250} />
                </div>
            </div>
            <div className="flex-1">
                <h1 className="text-3xl font-semibold text-slate-800">{product.name}</h1>
                <div className='flex items-center mt-2'>
                    {Array(5).fill('').map((_, index) => (
                        <StarIcon key={index} size={14} className='text-transparent mt-0.5' fill={averageRating >= index + 1 ? "#00C950" : "#D1D5DB"} />
                    ))}
                    <p className="text-sm ml-3 text-slate-500">{product.rating.length} Reviews</p>
                </div>
                <div className="flex items-start my-6 gap-3 text-2xl font-semibold text-slate-800">
                    <p> {formatMoney(product.price, product.currency)} </p>
                    {product.mrp > product.price && <p className="text-xl text-slate-500 line-through">{formatMoney(product.mrp, product.currency)}</p>}
                </div>
                {product.mrp > product.price && (
                    <div className="flex items-center gap-2 text-slate-500">
                        <TagIcon size={14} />
                        <p>Save {((product.mrp - product.price) / product.mrp * 100).toFixed(0)}% right now</p>
                    </div>
                )}
                {product.offer && (
                    <p className="mt-2 text-sm text-green-600">{product.offer.name}: {offerLabel(product.offer, product.currency)}, was {formatMoney(product.basePrice, product.currency)}. Ends {new Date(product.offer.endsAt).toLocaleDateString()}</p>
                )}
                {!product.inStock ? (
                    <p className="mt-2 text-sm text-slate-500">Out of stock</p>
                ) : product.quantity <= 5 && (
                    <p className="mt-2 text-sm text-slate-500">Only {product.quantity} left in stock</p>
                )}
                <div className="flex items-end gap-5 mt-10">
                    {
                        cart[productId] && (
                            <div className="flex flex-col gap-3">
                                <p className="text-lg text-slate-800 font-semibold">Quantity</p>
                                <Counter productId={productId} max={product.quantity} />
                            </div>
                        )
                    }
                    <button disabled={!product.inStock && !cart[productId]} onClick={() => !cart[productId] ? addToCartHandler() : router.push('/cart')} className="bg-slate-800 text-white px-10 py-3 text-sm font-medium rounded hover:bg-slate-900 active:scale-95 transition disabled:bg-slate-300 disabled:cursor-not-allowed disabled:active:scale-100">
                        {cart[productId] ? 'View Cart' : product.inStock ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                </div>
                <hr className="border-gray-300 my-5" />
                <div className="flex flex-col gap-4 text-slate-500">
                    <p className="flex gap-3"> <EarthIcon className="text-slate-400" /> Free shipping worldwide </p>
                    <p className="flex gap-3"> <CreditCardIcon className="text-slate-400" /> 100% Secured Payment </p>
                    <p className="flex gap-3"> <UserIcon className="text-slate-400" /> Trusted by top brands </p>
                </div>

            </div>
        </div>
    )
}

export default ProductDetails