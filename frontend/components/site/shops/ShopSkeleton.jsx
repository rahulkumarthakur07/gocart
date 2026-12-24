// Plain shapes in place of a shop page while it loads, one set for each page.

const Bone = ({ className }) => <div className={`bone ${className}`} />
const times = (count, draw) => Array.from({ length: count }, (_, index) => draw(index))

const Heading = () => <Bone className="h-12 w-80 max-w-full" />
const Cards = ({ count = 8 }) => (
    <div className="items">
        {times(count, (index) => <div key={index}><Bone className="h-56" /><Bone className="mt-4 h-5 w-3/4" /><Bone className="mt-2 h-4 w-1/3" /></div>)}
    </div>
)
const Rows = () => <div className="mt-10 grid gap-5 md:grid-cols-3">{times(6, (index) => <Bone key={index} className="h-48" />)}</div>

export const CartSkeleton = () => (
    <div role="status" aria-label="Loading your cart" className="two pay">
        <div className="space-y-5">{times(3, (index) => <Bone key={index} className="h-28" />)}</div>
        <Bone className="h-96" />
    </div>
)

const pages = {
    home: () => <><Bone className="h-[30rem]" /><div className="mt-10"><Cards count={4} /></div></>,
    products: () => <><Heading /><Bone className="my-6 h-12" /><Cards /></>,
    product: () => <div className="two"><Bone className="h-[30rem]" /><div><Bone className="h-12 w-3/4" /><Bone className="mt-6 h-7 w-32" /><Bone className="mt-10 h-13" /><Bone className="mt-10 h-40" /></div></div>,
    offers: () => <><Heading /><Rows /></>,
    reviews: () => <><Heading /><Rows /></>,
    cart: () => <><Heading /><div className="mt-8"><CartSkeleton /></div></>,
}

// Lies over the page that is left, below the menu, so "back" returns to the same place on it.
export default function ShopSkeleton({ name }) {
    const Page = pages[name]
    return <div role="status" aria-label="Loading" className="loading"><div className="wrap"><Page /></div></div>
}
