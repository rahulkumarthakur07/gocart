'use client'
import { addToCart, removeFromCart } from "@/lib/features/cart/cartSlice";
import { useDispatch, useSelector } from "react-redux";

const Counter = ({ itemKey, max = Infinity }) => {

    const { cartItems } = useSelector(state => state.cart);

    const dispatch = useDispatch();

    const addToCartHandler = () => {
        dispatch(addToCart({ key: itemKey }))
    }

    const removeFromCartHandler = () => {
        dispatch(removeFromCart({ key: itemKey }))
    }

    return (
        <div className="inline-flex items-center gap-1 sm:gap-3 px-3 py-1 rounded border border-slate-200 max-sm:text-sm text-slate-600">
            <button onClick={removeFromCartHandler} className="p-1 select-none">-</button>
            <p className="p-1">{cartItems[itemKey]}</p>
            <button onClick={addToCartHandler} disabled={cartItems[itemKey] >= max} className="p-1 select-none disabled:opacity-40 disabled:cursor-not-allowed">+</button>
        </div>
    )
}

export default Counter