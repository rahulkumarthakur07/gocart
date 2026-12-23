'use client'
import Loading from "@/components/Loading"
import Title from "@/components/Title"
import { api } from "@/lib/api"
import { getStoredUser } from "@/lib/auth-client"
import { useDefaultCurrency } from "@/lib/features/currency/currencySlice"
import { formatMoney } from "@/lib/money"
import { planFeatures } from "@/lib/plans"
import { CheckIcon } from "lucide-react"
import Link from "@/components/Link"
import { useEffect, useState } from "react"

export default function PricingPage() {

    const currency = useDefaultCurrency()
    const [plans, setPlans] = useState(null)
    const [failed, setFailed] = useState(false)
    const [isVendor, setIsVendor] = useState(false)

    useEffect(() => {
        setIsVendor(getStoredUser()?.role === 'VENDOR')
        api('/api/plans').then(setPlans).catch(() => setFailed(true))
    }, [])

    if (failed) return (
        <div className="min-h-[70vh] mx-6 flex items-center justify-center text-slate-400">
            <h1 className="text-2xl sm:text-4xl font-semibold">Could not load plans</h1>
        </div>
    )
    if (!plans) return <Loading />

    return (
        <div className="min-h-[70vh] mx-6">
            <div className="max-w-6xl mx-auto my-20">
                <Title title="Seller Plans" description="Open your store on Yetiwize for free, and upgrade when your catalog grows." visibleButton={false} href="/pricing" />

                <div className={`mt-12 grid gap-6 ${{ 1: 'mx-auto max-w-sm', 2: 'mx-auto max-w-4xl md:grid-cols-2', 4: 'md:grid-cols-2 lg:grid-cols-4' }[plans.length] || 'md:grid-cols-3'}`}>
                    {plans.map((plan) => (
                        <div key={plan.id} className={`flex flex-col rounded-xl border p-7 text-sm text-slate-600 ${plan.isFeatured ? 'border-green-500' : 'border-slate-200'}`}>
                            <h2 className="text-xl font-medium text-slate-800">{plan.name}</h2>
                            <p className="mt-1 text-slate-500">{plan.description}</p>
                            <p className="mt-6 text-3xl font-semibold text-slate-800">
                                {plan.price ? formatMoney(plan.price, currency) : 'Free'}
                                {plan.price > 0 && <span className="text-sm font-normal text-slate-500"> / month</span>}
                            </p>
                            <ul className="my-6 flex-1 space-y-3">
                                {planFeatures(plan).map((feature) => (
                                    <li key={feature} className="flex items-center gap-2">
                                        <CheckIcon size={16} className="shrink-0 text-green-500" /> {feature}
                                    </li>
                                ))}
                            </ul>
                            <Link href={isVendor ? '/store/billing' : '/create-store'} className="bg-slate-800 text-white text-center py-2.5 rounded hover:bg-slate-900 active:scale-95 transition">
                                {isVendor ? 'Manage your plan' : 'Create your store'}
                            </Link>
                        </div>
                    ))}
                </div>

                <p className="mt-8 text-center text-sm text-slate-500">
                    Every store starts on {plans[0]?.name}. Paid plans begin once our team approves your request.
                </p>
                <p className="mt-2 text-center text-xs text-slate-400">
                    Plans are for sellers. Plus is a separate membership for shoppers.
                </p>
            </div>
        </div>
    )
}
