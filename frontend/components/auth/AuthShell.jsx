'use client'
import { ChevronRightIcon } from 'lucide-react'
import Link from '@/components/Link'

const AuthShell = ({ eyebrow, heading, subtitle, panelText = 'Sign in to track orders, save your cart, and manage your store from one place.', children }) => {
    return (
        <div className="mx-6 min-h-[70vh] my-10">
            <div className="max-w-7xl mx-auto flex max-lg:flex-col gap-8">
                <div className="relative flex-1 flex flex-col justify-center bg-green-200 rounded-3xl p-8 sm:p-16 group">
                    <div className="inline-flex items-center gap-3 bg-green-300 text-green-600 pr-4 p-1 rounded-full text-xs sm:text-sm w-fit">
                        <span className="bg-green-600 px-3 py-1 max-sm:ml-1 rounded-full text-white text-xs">ACCOUNT</span>
                        Shop smarter with Yetiwize
                        <ChevronRightIcon className="group-hover:ml-2 transition-all" size={16} />
                    </div>
                    <h2 className="text-3xl sm:text-5xl leading-[1.2] my-3 font-medium bg-gradient-to-r from-slate-600 to-[#A0FF74] bg-clip-text text-transparent max-w-md">
                        Gadgets you'll love. Prices you'll trust.
                    </h2>
                    <p className="text-slate-800 text-sm font-medium mt-4 max-w-sm">
                        {panelText}
                    </p>
                    <Link href="/shop" className="bg-slate-800 text-white text-sm py-2.5 px-7 mt-8 rounded-md hover:bg-slate-900 hover:scale-103 active:scale-95 transition w-fit">
                        CONTINUE SHOPPING
                    </Link>
                </div>

                <div className="w-full lg:max-w-md flex flex-col justify-center text-slate-500">
                    <p className="text-xs font-semibold text-green-600 mb-2">{eyebrow}</p>
                    <h1 className="text-3xl text-slate-500">{heading}</h1>
                    <p className="mt-2 max-w-lg">{subtitle}</p>
                    <div className="mt-8">{children}</div>
                </div>
            </div>
        </div>
    )
}

export default AuthShell
