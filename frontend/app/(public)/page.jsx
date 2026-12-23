'use client'
import BestSelling from "@/components/BestSelling";
import FeaturedStores from "@/components/FeaturedStores";
import Hero from "@/components/Hero";
import Newsletter from "@/components/Newsletter";
import OurSpecs from "@/components/OurSpec";
import LatestProducts from "@/components/LatestProducts";
import StoreIntegrations from "@/components/StoreIntegrations";
import StoreOffers from "@/components/StoreOffers";

export default function Home() {
    return (
        <div>
            <Hero />
            <OurSpecs />
            <StoreIntegrations />
            <FeaturedStores />
            <StoreOffers />
            <LatestProducts />
            <BestSelling />
            <Newsletter />
        </div>
    );
}
