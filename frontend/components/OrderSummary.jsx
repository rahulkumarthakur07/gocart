import { PlusIcon, SquarePenIcon, XIcon } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react'
import AddressModal from './AddressModal';
import CheckoutCode, { sendCode } from './CheckoutCode';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { useNavigate } from '@/lib/navigation';
import { api } from '@/lib/api';
import { getStoredUser, getToken } from '@/lib/auth-client';
import { checkoutError, sameEmail, savedCheckout, saveCheckout } from '@/lib/checkout';
import { clearCart } from '@/lib/features/cart/cartSlice';
import { productsChanged } from '@/lib/features/product/productSlice';
import { formatMoney } from '@/lib/money';
import { forgetLinks, linksFor } from '@/lib/share-links';
import Required from '@/components/Required';

// The classes of the marketplace. A themed store passes its own, with `address` for the form.
const marketplace = {
    box: 'lg:max-w-[340px] bg-slate-50/30 border border-slate-200 rounded-xl',
    heading: 'text-xl font-medium text-slate-600',
    select: 'border border-slate-400 p-2 rounded',
    coupon: 'border border-slate-400 p-1.5 rounded',
    apply: 'bg-slate-600 px-3 rounded hover:bg-slate-800',
    button: 'bg-slate-700 py-2.5 rounded hover:bg-slate-900',
}

// cartPath is where a shopper comes back to after signing in.
const OrderSummary = ({ quote, applyCoupon, removeCoupon, refresh, cartPath = '/cart', look = marketplace }) => {

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const addressList = useSelector(state => state.address.list);

    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [couponCodeInput, setCouponCodeInput] = useState('');
    const [placing, setPlacing] = useState(false);
    // Set at once, so a second click finds it before the button is drawn again.
    const busy = useRef(false);
    // What the shopper typed, or null for the address that is known.
    const [typedEmail, setTypedEmail] = useState(null);
    const [emailError, setEmailError] = useState('');
    // The address that gets or got a code. See lib/checkout.js.
    const [checkout, setCheckoutState] = useState(null);
    const [askingCode, setAskingCode] = useState(false);
    const [account, setAccount] = useState('');
    const emailInput = useRef(null);
    const email = typedEmail ?? (selectedAddress?.email || account);
    const setCheckout = (next) => { setCheckoutState(next); saveCheckout(next); }
    const isConfirmed = Boolean(checkout?.verified && checkout.until > Date.now() && sameEmail(checkout.email, email));

    useEffect(() => {
        setAccount(getStoredUser()?.email || '');
        const saved = savedCheckout();
        if (!saved) return;
        setCheckoutState(saved);
        setTypedEmail(saved.email);
    }, []);

    const coupon = quote.coupon;
    // Stores with different currencies are added up one by one: there is no combined total.
    const mixed = quote.stores.length > 1 && !quote.currency;
    const parts = mixed ? quote.stores : [quote];
    // How much more to buy for free delivery, for each store that offers it.
    const almostFree = quote.stores.filter((store) => store.deliveryFee > 0 && store.freeDeliveryFrom)
        .map((store) => ({ ...store, missing: store.freeDeliveryFrom - (store.total - store.deliveryFee) }));

    const handleCouponCode = async (event) => {
        event.preventDefault();
        const code = couponCodeInput.trim();
        if (!code) throw new Error('Enter a coupon code');
        await applyCoupon(code);
    }

    const openAddressModal = () => {
        if (!getToken()) return navigate(`/login?next=${cartPath}`);
        setShowAddressModal(true);
    }

    const refuseEmail = (message) => {
        setEmailError(message);
        emailInput.current?.focus();
    }

    // The order waits until the email address is confirmed. Then it is placed with everything
    // the shopper chose before.
    const handleContinue = async () => {
        if (busy.current) return;
        if (!getToken()) return navigate(`/login?next=${cartPath}`);
        if (!selectedAddress) return toast.error('Select a delivery address');
        if (!quote.canCheckout) return toast.error('Some items are not available. Update your cart first.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return refuseEmail('Enter a valid email address');
        if (isConfirmed) return placeOrder(checkout);
        // The code that was sent a moment ago still works.
        if (checkout && !checkout.verified && checkout.until > Date.now() && sameEmail(checkout.email, email)) return setAskingCode(true);

        busy.current = true;
        setPlacing(true);
        setEmailError('');
        try {
            const sent = await sendCode(email);
            setCheckout(sent);
            setTypedEmail(sent.email);
            setAskingCode(true);
        } catch (error) {
            if (error.status === 401) navigate(`/login?next=${cartPath}`);
            else refuseEmail(checkoutError(error));
        }
        busy.current = false;
        setPlacing(false);
    }

    const placeOrder = async (confirmed) => {
        if (busy.current) return;
        busy.current = true;
        setPlacing(true);
        const storeIds = quote.stores.map(({ id }) => id);
        const pending = toast.loading('placing Order...');
        const finish = (message) => {
            setCheckout(null);
            forgetLinks(storeIds);
            toast.success(message, { id: pending });
            dispatch(clearCart());
            dispatch(productsChanged());
            // The cart is empty now: "back" skips it.
            navigate('/orders', { replace: true });
        }
        try {
            const { storeCount } = await api('/api/orders', {
                method: 'POST',
                body: {
                    addressId: selectedAddress.id,
                    verificationId: confirmed.id,
                    email: confirmed.email,
                    paymentMethod,
                    couponCode: coupon?.code,
                    expectedTotals: quote.stores.map(({ id, total, currency }) => ({ storeId: id, total, currency: currency.code })),
                    ...linksFor(storeIds),
                },
            });
            finish(storeCount > 1 ? `Order placed with ${storeCount} stores` : 'Order placed');
        } catch (error) {
            const reason = error.data?.reason;
            // It went through before, and only the answer was lost.
            if (reason === 'already_placed') return finish(error.message);
            toast.error(checkoutError(error), { id: pending });
            if (reason === 'verify_email') setCheckout(null);
            if (error.status === 401) navigate(`/login?next=${cartPath}`);
            // Stock or a price changed: show the shopper the current cart.
            else refresh().catch(() => {});
            busy.current = false;
            setPlacing(false);
        }
    }

    return (
        <div className={`w-full max-w-lg text-slate-500 text-sm p-7 ${look.box}`}>
            <h2 className={look.heading}>Payment Summary</h2>
            <p className='text-slate-400 text-xs my-4'>Payment Method</p>
            <div className='flex gap-2 items-center'>
                <input type="radio" id="COD" onChange={() => setPaymentMethod('COD')} checked={paymentMethod === 'COD'} className='accent-gray-500' />
                <label htmlFor="COD" className='cursor-pointer'>COD</label>
            </div>
            <div className='flex gap-2 items-center mt-1'>
                <input type="radio" id="STRIPE" name='payment' disabled className='accent-gray-500' />
                <label htmlFor="STRIPE" className='text-slate-400'>Stripe Payment (coming soon)</label>
            </div>
            <div className='my-4 py-4 border-y border-slate-200 text-slate-400'>
                <p>Address<Required /></p>
                {
                    selectedAddress ? (
                        <div className='flex gap-2 items-center'>
                            <p>{selectedAddress.name}, {selectedAddress.city}, {selectedAddress.state}, {selectedAddress.zip}</p>
                            <SquarePenIcon onClick={() => setSelectedAddress(null)} className='cursor-pointer' size={18} />
                        </div>
                    ) : (
                        <div>
                            {
                                addressList.length > 0 && (
                                    <select className={`w-full my-3 outline-none ${look.select}`} onChange={(e) => setSelectedAddress(addressList[e.target.value])} >
                                        <option value="">Select Address</option>
                                        {
                                            addressList.map((address, index) => (
                                                <option key={index} value={index}>{address.name}, {address.city}, {address.state}, {address.zip}</option>
                                            ))
                                        }
                                    </select>
                                )
                            }
                            <button className='flex items-center gap-1 text-slate-600 mt-1' onClick={openAddressModal} >Add Address <PlusIcon size={18} /></button>
                        </div>
                    )
                }
            </div>
            <div className='mb-4 pb-4 border-b border-slate-200 text-slate-400'>
                <label>Email<Required />
                    <input ref={emailInput} type="email" name="email" autoComplete="email" maxLength={254} value={email} disabled={placing} onChange={(e) => { setTypedEmail(e.target.value); setEmailError('') }} aria-required aria-invalid={Boolean(emailError)} aria-describedby="checkout-email-note" placeholder="name@example.com" className={`mt-1 w-full outline-none text-slate-600 ${look.select}`} />
                </label>
                <p id="checkout-email-note" aria-live="polite" className={`mt-1 text-xs ${emailError ? 'text-red-500' : isConfirmed ? 'text-green-600' : ''}`}>{emailError || (isConfirmed ? 'Confirmed' : 'We send a 4-digit code here to confirm your order, and news about it.')}</p>
            </div>
            <div className='pb-4 border-b border-slate-200'>
                {parts.map((part) => (
                    <div key={part.id || 'all'} className={mixed ? 'mb-4' : ''}>
                        {mixed && <p className='mb-1 font-medium text-slate-600'>{part.name}</p>}
                        <div className='flex justify-between'>
                            <div className='flex flex-col gap-1 text-slate-400'>
                                <p>Subtotal:</p>
                                {part.offerDiscount > 0 && <p>Offers:</p>}
                                {coupon && <p>Coupon:</p>}
                                <p>Delivery:</p>
                            </div>
                            <div className='flex flex-col gap-1 font-medium text-right'>
                                <p>{formatMoney(part.subtotal, part.currency)}</p>
                                {part.offerDiscount > 0 && <p>-{formatMoney(part.offerDiscount, part.currency)}</p>}
                                {coupon && <p>-{formatMoney(part.couponDiscount, part.currency)}</p>}
                                <p>{part.deliveryFee > 0 ? formatMoney(part.deliveryFee, part.currency) : 'Free'}</p>
                            </div>
                        </div>
                    </div>
                ))}
                {almostFree.map((store) => <p key={store.id} className='mt-2 text-xs text-green-600'>Add {formatMoney(store.missing, store.currency)} more{quote.storeCount > 1 && ` from ${store.name}`} for free delivery.</p>)}
                {
                    !coupon ? (
                        <form onSubmit={e => toast.promise(handleCouponCode(e), { loading: 'Checking Coupon...', success: 'Coupon applied', error: (error) => error.message })} className='flex justify-center gap-3 mt-3'>
                            <input onChange={(e) => setCouponCodeInput(e.target.value)} value={couponCodeInput} type="text" placeholder='Coupon Code' className={`w-full outline-none ${look.coupon}`} />
                            <button className={`text-white active:scale-95 transition-all ${look.apply}`}>Apply</button>
                        </form>
                    ) : (
                        <div className='w-full flex items-center justify-center gap-2 text-xs mt-2'>
                            <p>Code: <span className='font-semibold ml-1'>{coupon.code.toUpperCase()}</span></p>
                            <p>{coupon.description}</p>
                            <XIcon size={18} onClick={removeCoupon} className='hover:text-red-700 transition cursor-pointer' />
                        </div>
                    )
                }
            </div>
            <div className='flex flex-col gap-1 py-4'>
                {parts.map((part) => (
                    <div key={part.id || 'all'} className='flex justify-between'>
                        <p>{mixed ? `Total, ${part.name}:` : 'Total:'}</p>
                        <p className='font-medium text-right'>{formatMoney(part.total, part.currency)}</p>
                    </div>
                ))}
            </div>
            {mixed && <p className='pb-3 text-xs text-slate-400'>These stores use different currencies, so each one has its own total.</p>}
            {quote.storeCount > 1 && <p className='pb-3 text-xs text-slate-400'>Ships as {quote.storeCount} orders, one from each store.</p>}
            <button disabled={placing} onClick={handleContinue} className={`w-full text-white active:scale-95 transition-all disabled:opacity-60 ${look.button}`}>{placing ? 'One moment...' : isConfirmed ? 'Place Order' : 'Continue'}</button>

            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} onAdded={setSelectedAddress} look={look.address} />}
            {askingCode && checkout && (
                <CheckoutCode
                    checkout={checkout}
                    look={look.address}
                    onSent={setCheckout}
                    onVerified={(confirmed) => { setCheckout(confirmed); setAskingCode(false); placeOrder(confirmed) }}
                    onClose={() => { setAskingCode(false); setTimeout(() => emailInput.current?.focus()) }}
                />
            )}

        </div>
    )
}

export default OrderSummary