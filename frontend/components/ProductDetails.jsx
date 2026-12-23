'use client'

import { addToCart } from "@/lib/features/cart/cartSlice";
import { StarIcon, TagIcon, EarthIcon, CreditCardIcon, UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Counter from "./Counter";
import ProductImage from "./ProductImage";
import { formatMoney, offerLabel } from "@/lib/money";
import { cartKey } from "@/lib/options";
import { useDispatch, useSelector } from "react-redux";

const ProductDetails = ({ product }) => {

    const productId = product.id;

    const cart = useSelector(state => state.cart.cartItems);
    const dispatch = useDispatch();

    const router = useRouter()

    const { colors, sizes, variants } = product;
    const hasOptions = variants.length > 0;
    const stockOf = (colorId, size) => variants.find((variant) => variant.colorId === colorId && variant.size === size)?.quantity ?? 0;

    // Starts on the first color that is in stock. A size is the shopper's choice, unless there is one.
    const [colorId, setColorId] = useState(() => (colors.find(({ id }) => variants.some((variant) => variant.colorId === id && variant.quantity > 0)) || colors[0])?.id ?? null);
    const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : null);
    const color = colors.find(({ id }) => id === colorId);
    const images = color?.images.length ? color.images : product.images;
    const [mainImage, setMainImage] = useState(images[0]);

    const needsSize = sizes.length > 0 && !size;
    const variant = needsSize ? null : variants.find((item) => item.colorId === colorId && item.size === size);
    const key = cartKey(productId, variant?.id);
    const inCart = !needsSize && cart[key];
    const available = !hasOptions ? product.quantity : variant ? variant.quantity : variants.filter((item) => item.colorId === colorId).reduce((sum, item) => sum + item.quantity, 0);
    const inStock = product.inStock && available > 0;

    const pickColor = (picked) => {
        setColorId(picked.id)
        setMainImage((picked.images.length ? picked.images : product.images)[0])
    }

    const addToCartHandler = () => {
        dispatch(addToCart({ key }))
    }

    const averageRating = product.rating.length ? product.rating.reduce((acc, item) => acc + item.rating, 0) / product.rating.length : 0;
    
    return (
        <div className="flex max-lg:flex-col gap-12">
            <div className="flex max-sm:flex-col-reverse gap-3">
                <div className="flex sm:flex-col gap-3">
                    {images.map((image, index) => (
                        <div key={index} onClick={() => setMainImage(image)} className="bg-slate-100 flex items-center justify-center size-26 rounded-lg group cursor-pointer">
                            <ProductImage full src={image} className="group-hover:scale-103 group-active:scale-95 transition" width={45} height={45} />
                        </div>
                    ))}
                </div>
                <div className="flex justify-center items-center h-100 sm:size-113 bg-slate-100 rounded-lg ">
                    <ProductImage full src={mainImage} width={250} height={250} />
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
                {colors.length > 0 && (
                    <div className="mt-6">
                        <p className="text-sm text-slate-500">Color: <span className="font-medium text-slate-800">{color?.name}</span></p>
                        <div className="mt-3 flex flex-wrap gap-3">
                            {colors.map((item) => (
                                <button key={item.id} type="button" title={item.name} aria-label={item.name} aria-pressed={item.id === colorId} onClick={() => pickColor(item)} style={{ backgroundColor: item.hex }} className={`size-8 rounded-full border border-slate-200 ring-offset-2 active:scale-95 transition ${item.id === colorId ? 'ring-2 ring-slate-800' : 'hover:ring-2 hover:ring-slate-300'}`} />
                            ))}
                        </div>
                    </div>
                )}
                {sizes.length > 0 && (
                    <div className="mt-6">
                        <p className="text-sm text-slate-500">Size{size && <>: <span className="font-medium text-slate-800">{size}</span></>}</p>
                        <div className="mt-3 flex flex-wrap gap-3">
                            {sizes.map((item) => (
                                <button key={item} type="button" aria-pressed={item === size} disabled={!stockOf(colorId, item)} onClick={() => setSize(item)} className={`px-5 py-2 rounded-lg text-xs sm:text-sm transition disabled:line-through disabled:opacity-50 disabled:cursor-not-allowed ${item === size ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500 enabled:hover:bg-slate-600 enabled:hover:text-white'}`}>{item}</button>
                            ))}
                        </div>
                    </div>
                )}
                {!inStock ? (
                    <p className="mt-2 text-sm text-slate-500">{hasOptions && product.inStock ? 'This option is out of stock' : 'Out of stock'}</p>
                ) : !needsSize && available <= 5 && (
                    <p className="mt-2 text-sm text-slate-500">Only {available} left in stock</p>
                )}
                <div className="flex items-end gap-5 mt-10">
                    {
                        inCart && (
                            <div className="flex flex-col gap-3">
                                <p className="text-lg text-slate-800 font-semibold">Quantity</p>
                                <Counter itemKey={key} max={available} />
                            </div>
                        )
                    }
                    <button disabled={!inCart && (!inStock || needsSize)} onClick={() => !inCart ? addToCartHandler() : router.push('/cart')} className="bg-slate-800 text-white px-10 py-3 text-sm font-medium rounded hover:bg-slate-900 active:scale-95 transition disabled:bg-slate-300 disabled:cursor-not-allowed disabled:active:scale-100">
                        {inCart ? 'View Cart' : !inStock ? 'Out of Stock' : needsSize ? 'Choose a Size' : 'Add to Cart'}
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