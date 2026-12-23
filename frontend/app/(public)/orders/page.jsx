'use client'
import PageTitle from "@/components/PageTitle"
import { useEffect, useState } from "react";
import OrderItem from "@/components/OrderItem";
import Loading from "@/components/Loading";
import { api } from "@/lib/api";
import { getToken } from "@/lib/auth-client";
import { fetchProducts } from "@/lib/features/product/productSlice";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";

export default function Orders() {

    const router = useRouter();
    const dispatch = useDispatch();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!getToken()) {
            router.replace('/login?next=/orders');
            return;
        }
        api('/api/orders')
            .then(setOrders)
            .catch((error) => toast.error(error.message))
            .finally(() => setLoading(false));
    }, [router]);

    const cancelOrder = async (order) => {
        if (!confirm('Cancel this order?')) return;
        try {
            const updated = await api(`/api/orders/${order.id}/cancel`, { method: 'PATCH' });
            setOrders((current) => current.map((item) => item.id === updated.id ? updated : item));
            dispatch(fetchProducts());
            toast.success('Order cancelled');
        } catch (error) {
            toast.error(error.message);
        }
    };

    if (loading) return <Loading />;

    return (
        <div className="min-h-[70vh] mx-6">
            {orders.length > 0 ? (
                (
                    <div className="my-20 max-w-7xl mx-auto">
                        <PageTitle heading="My Orders" text={`Showing total ${orders.length} orders`} linkText={'Go to home'} />

                        <table className="w-full max-w-5xl text-slate-500 table-auto border-separate border-spacing-y-12 border-spacing-x-4">
                            <thead>
                                <tr className="max-sm:text-sm text-slate-600 max-md:hidden">
                                    <th className="text-left">Product</th>
                                    <th className="text-center">Total Price</th>
                                    <th className="text-left">Address</th>
                                    <th className="text-left">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <OrderItem order={order} key={order.id} onCancel={cancelOrder} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            ) : (
                <div className="min-h-[80vh] mx-6 flex items-center justify-center text-slate-400">
                    <h1 className="text-2xl sm:text-4xl font-semibold">You have no orders</h1>
                </div>
            )}
        </div>
    )
}