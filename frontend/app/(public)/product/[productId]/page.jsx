'use client'
import Loading from "@/components/Loading";
import ProductDescription from "@/components/ProductDescription";
import ProductDetails from "@/components/ProductDetails";
import { api } from "@/lib/api";
import { recordVisit } from "@/lib/visits";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function Product() {

    const { productId } = useParams();
    const [product, setProduct] = useState(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        let current = true;
        setProduct(null);
        setMessage('');
        api(`/api/products/${productId}`)
            .then((data) => {
                if (!current) return;
                setProduct(data);
                recordVisit({ productId: data.id });
            })
            .catch((error) => current && setMessage(error.status === 404 ? 'This product is not available' : 'Could not load this product'));
        scrollTo(0, 0)
        return () => { current = false };
    }, [productId]);

    if (message) return (
        <div className="min-h-[70vh] mx-6 flex items-center justify-center text-center text-slate-400">
            <h1 className="text-2xl sm:text-4xl font-semibold">{message}</h1>
        </div>
    );
    if (!product) return <Loading />;

    return (
        <div className="mx-6">
            <div className="max-w-7xl mx-auto">

                {/* Breadcrums */}
                <div className="  text-gray-600 text-sm mt-8 mb-5">
                    Home / Products / {product.category}
                </div>

                {/* Product Details */}
                <ProductDetails product={product} />

                {/* Description & Reviews */}
                <ProductDescription product={product} />
            </div>
        </div>
    );
}
