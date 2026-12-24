'use client'
import { useEffect, useState } from "react";
import Closing from "@/components/landing/Closing";
import Dashboard from "@/components/landing/dashboard/Dashboard";
import Features from "@/components/landing/Features";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import OnePlace from "@/components/landing/OnePlace";
import Plans from "@/components/landing/Plans";
import ShopShowcase from "@/components/landing/ShopShowcase";
import Testimonials from "@/components/landing/Testimonials";
import { api } from "@/lib/api";

export default function Home() {

    const [plans, setPlans] = useState([])

    useEffect(() => {
        api('/api/plans').then(setPlans).catch(() => {})
    }, [])

    return (
        <main>
            <Hero />
            <Dashboard />
            <OnePlace />
            <HowItWorks />
            <Features plans={plans} />
            <Testimonials />
            <Plans plans={plans} />
            <ShopShowcase />
            <Closing />
        </main>
    );
}
