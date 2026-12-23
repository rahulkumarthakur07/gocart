'use client'
import Counter from "@/components/Counter";
import OrderSummary from "@/components/OrderSummary";
import PageTitle from "@/components/PageTitle";
import Loading from "@/components/Loading";
import ProductImage from "@/components/ProductImage";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/money";
import { optionText } from "@/lib/options";
import { deleteItemFromCart, setCart } from "@/lib/features/cart/cartSlice";
import { Trash2Icon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const issueText = {
    unavailable: () => 'No longer available',
    out_of_stock: () => 'Out of stock',
    choose_options: () => 'Choose a color or size on the product page',
    insufficient_stock: (item) => `Only ${item.availableQuantity} left`,
};

export default function Cart() {

    const { cartItems } = useSelector(state => state.cart);
    const dispatch = useDispatch();

    const [quote, setQuote] = useState(null);
    const [couponCode, setCouponCode] = useState('');
    const [failed, setFailed] = useState(false);
    const latest = useRef(0);

    // The API prices the cart, so the total here is the total charged at checkout.
    const fetchQuote = async (code = couponCode) => {
        const request = ++latest.current;
        const data = await api('/api/cart/quote', { method: 'POST', body: { cart: cartItems, couponCode: code } });
        if (request !== latest.current) return data;
        setQuote(data);
        setFailed(false);
        // Products that were deleted come back missing: drop them here too.
        if (Object.keys(data.cart).length < Object.keys(cartItems).length) dispatch(setCart(data.cart));
        return data;
    }

    const applyCoupon = async (code) => {
        const data = await fetchQuote(code);
        if (data.couponError) throw new Error(data.couponError);
        setCouponCode(code);
    }

    const removeCoupon = () => {
        setCouponCode('');
        fetchQuote('').catch(() => setFailed(true));
    }

    const handleDeleteItemFromCart = (key) => {
        dispatch(deleteItemFromCart({ key }))
    }

    useEffect(() => {
        fetchQuote().catch(() => setFailed(true));
    }, [cartItems]);

    if (failed) return (
        <div className="min-h-[80vh] mx-6 flex items-center justify-center text-slate-400">
            <h1 className="text-2xl sm:text-4xl font-semibold">Could not load your cart</h1>
        </div>
    );
    if (!quote) return <Loading />;

    const cartArray = quote.items;

    return cartArray.length > 0 ? (
        <div className="min-h-screen mx-6 text-slate-800">

            <div className="max-w-7xl mx-auto ">
                {/* Title */}
                <PageTitle heading="My Cart" text="items in your cart" linkText="Add more" path="/shop" />

                <div className="flex items-start justify-between gap-5 max-lg:flex-col">

                    <table className="w-full max-w-4xl text-slate-600 table-auto">
                        <thead>
                            <tr className="max-sm:text-sm">
                                <th className="text-left">Product</th>
                                <th>Quantity</th>
                                <th>Total Price</th>
                                <th className="max-md:hidden">Remove</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                cartArray.map((item) => (
                                    <tr key={item.key} className="space-x-2">
                                        <td className="flex gap-3 my-4">
                                            <div className="flex gap-3 items-center justify-center bg-slate-100 size-18 rounded-md">
                                                <ProductImage src={item.variant?.image || item.images[0]} className="h-14 w-auto" width={45} height={45} />
                                            </div>
                                            <div>
                                                <p className="max-sm:text-sm">{item.name}</p>
                                                <p className="text-xs text-slate-500">{optionText(item.variant) || item.category}</p>
                                                <p>{formatMoney(item.price, item.currency)}{item.offer && <span className="ml-2 text-xs text-slate-400 line-through">{formatMoney(item.basePrice, item.currency)}</span>}</p>
                                                {item.issue && <p className="text-xs text-red-500">{issueText[item.issue](item)}</p>}
                                                {item.issue && <button onClick={() => handleDeleteItemFromCart(item.key)} className="md:hidden text-xs text-red-500">Remove</button>}
                                            </div>
                                        </td>
                                        <td className="text-center">
                                            <Counter itemKey={item.key} max={item.availableQuantity} />
                                        </td>
                                        <td className="text-center">{formatMoney(item.price * item.quantity, item.currency)}</td>
                                        <td className="text-center max-md:hidden">
                                            <button onClick={() => handleDeleteItemFromCart(item.key)} className=" text-red-500 hover:bg-red-50 p-2.5 rounded-full active:scale-95 transition-all">
                                                <Trash2Icon size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            }
                        </tbody>
                    </table>
                    <OrderSummary quote={quote} applyCoupon={applyCoupon} removeCoupon={removeCoupon} refresh={fetchQuote} />
                </div>
            </div>
        </div>
    ) : (
        <div className="min-h-[80vh] mx-6 flex items-center justify-center text-slate-400">
            <h1 className="text-2xl sm:text-4xl font-semibold">Your cart is empty</h1>
        </div>
    )
}