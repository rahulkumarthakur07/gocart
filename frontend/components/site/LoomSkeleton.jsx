import { wrap } from "./loom-shared"

// Plain shapes in place of a Loom page while it loads, one set for each page.

const Bone = ({ className }) => <div className={`animate-pulse bg-loom-cloth/10 motion-reduce:animate-none ${className}`} />
const times = (count, draw) => Array.from({ length: count }, (_, index) => draw(index))

const Heading = () => <Bone className="h-10 w-80 max-w-full lg:h-14" />
const Cards = ({ count = 8, className = 'lg:grid-cols-4' }) => (
    <div className={`grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 ${className}`}>
        {times(count, (index) => <div key={index}><Bone className="aspect-[4/5]" /><Bone className="mt-4 h-5 w-3/4" /><Bone className="mt-2 h-4 w-1/3" /></div>)}
    </div>
)
const Rows = () => <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">{times(6, (index) => <Bone key={index} className="h-52" />)}</div>

export const CartSkeleton = () => (
    <div role="status" aria-label="Loading your cart" className="mt-10 grid items-start gap-12 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">{times(3, (index) => <div key={index} className="flex gap-5"><Bone className="h-32 w-26 shrink-0" /><div className="flex-1 space-y-3 pt-2"><Bone className="h-5 w-1/2" /><Bone className="h-4 w-1/4" /></div></div>)}</div>
        <Bone className="h-96" />
    </div>
)

const pages = {
    home: () => <><Bone className="h-[36rem]" /><div className="mt-14"><Cards count={4} /></div></>,
    products: () => <><Heading /><div className="mt-10 grid gap-10 lg:grid-cols-[15rem_1fr]"><div className="space-y-4"><Bone className="h-12" />{times(5, (index) => <Bone key={index} className="h-5 w-2/3 max-lg:hidden" />)}</div><Cards count={6} className="lg:grid-cols-3" /></div></>,
    product: () => (
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
            <Bone className="aspect-square" />
            <div><Bone className="h-12 w-3/4" /><Bone className="mt-6 h-7 w-32" /><Bone className="mt-10 h-13 w-full" /><Bone className="mt-10 h-40" /></div>
        </div>
    ),
    offers: () => <><Heading /><Rows /></>,
    reviews: () => <><Heading /><Rows /></>,
    cart: () => <><Heading /><CartSkeleton /></>,
}

// Lies over the page that is left, below the menu, so "back" returns to the same place on it.
export default function LoomSkeleton({ name }) {
    const Page = pages[name]
    return (
        <div role="status" aria-label="Loading" className="fixed inset-0 z-20 overflow-hidden bg-loom-paper pt-24">
            <div className={`${wrap} pt-10`}><Page /></div>
        </div>
    )
}
