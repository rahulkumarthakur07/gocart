'use client'
import Link from "@/components/Link"
import { useSelector } from "react-redux"
import { categoriesOf, categoryHref } from "@/lib/categories"

const CategoriesMarquee = () => {

    const categories = categoriesOf(useSelector(state => state.product.list))
    // An even number of copies, because the animation moves the row by half its width.
    const copies = categories.length ? 2 * Math.ceil(12 / categories.length) : 0

    return (
        <div className="overflow-hidden w-full relative max-w-7xl mx-auto select-none group sm:my-20">
            <div className="absolute left-0 top-0 h-full w-20 z-10 pointer-events-none bg-gradient-to-r from-white to-transparent" />
            <div className="flex min-w-[200%] animate-[marqueeScroll_10s_linear_infinite] sm:animate-[marqueeScroll_40s_linear_infinite] group-hover:[animation-play-state:paused] gap-4" >
                {Array(copies).fill(categories).flat().map((category, index) => (
                    <Link key={index} href={categoryHref(category)} tabIndex={index < categories.length ? undefined : -1} aria-hidden={index >= categories.length} className="whitespace-nowrap px-5 py-2 bg-slate-100 rounded-lg text-slate-500 text-xs sm:text-sm hover:bg-slate-600 hover:text-white active:scale-95 transition-all duration-300">
                        {category}
                    </Link>
                ))}
            </div>
            <div className="absolute right-0 top-0 h-full w-20 md:w-40 z-10 pointer-events-none bg-gradient-to-l from-white to-transparent" />
        </div>
    );
};

export default CategoriesMarquee;