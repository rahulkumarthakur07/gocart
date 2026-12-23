import { wrap } from "./playful-shared"

// Grey shapes in place of a Playful page while it loads, one set for each page.

const Bone = ({ className }) => <div className={`animate-pulse bg-play-ink/10 motion-reduce:animate-none ${className}`} />
const times = (count, draw) => Array.from({ length: count }, (_, index) => draw(index))

const Heading = () => <Bone className="h-10 w-72 max-w-full rounded-full sm:h-12 lg:h-15" />

const Cards = ({ count = 8 }) => (
    <div className="mt-10 grid gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {times(count, (index) => (
            <div key={index} className="rounded-[1.75rem] bg-white p-3">
                <Bone className="aspect-[1.05] rounded-3xl" />
                <Bone className="mx-2 mt-5 h-5 w-3/4 rounded-full" />
                <Bone className="mx-2 mt-3 h-3.5 w-1/2 rounded-full" />
                <div className="flex items-center justify-between px-2 pb-1 pt-5"><Bone className="h-7 w-16 rounded-full" /><Bone className="h-10 w-20 rounded-full" /></div>
            </div>
        ))}
    </div>
)

const Blocks = ({ className }) => (
    <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {times(6, (index) => (
            <div key={index} className={`rounded-[2rem] bg-white p-7 ${className}`}>
                <div className="flex items-center gap-4"><Bone className="size-14 shrink-0 rounded-full" /><Bone className="h-5 w-1/2 rounded-full" /></div>
                <Bone className="mt-6 h-4 rounded-full" />
                <Bone className="mt-3 h-4 w-2/3 rounded-full" />
            </div>
        ))}
    </div>
)

export const CartSkeleton = () => (
    <div role="status" aria-label="Loading your cart" className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-4">
            {times(3, (index) => (
                <div key={index} className="flex items-center gap-4 rounded-[1.75rem] bg-white p-3 pr-5">
                    <Bone className="size-24 shrink-0 rounded-3xl" />
                    <div className="flex-1 space-y-3"><Bone className="h-5 w-1/2 rounded-full" /><Bone className="h-3.5 w-1/3 rounded-full" /></div>
                    <Bone className="h-7 w-16 rounded-full" />
                </div>
            ))}
        </div>
        <div className="space-y-5 rounded-[2rem] bg-white p-7">
            <Bone className="h-7 w-2/3 rounded-full" />
            {times(4, (index) => <Bone key={index} className="h-4 rounded-full" />)}
            <Bone className="h-12 rounded-full" />
            <Bone className="h-14 rounded-full" />
        </div>
    </div>
)

const pages = {
    home: () => <><Bone className="h-[43rem] rounded-[2.5rem]" /><Cards count={4} /></>,
    products: () => (
        <>
            <Heading />
            <Bone className="mt-14 h-12 rounded-full" />
            <div className="mt-4 flex gap-2 overflow-hidden">{times(4, (index) => <Bone key={index} className="h-10 w-28 shrink-0 rounded-full" />)}</div>
            <Cards />
        </>
    ),
    product: () => (
        <div className="mt-9 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <Bone className="aspect-square rounded-[2.5rem]" />
            <div>
                <Bone className="h-8 w-28 rounded-full" />
                <Bone className="mt-6 h-12 w-3/4 rounded-full" />
                <Bone className="mt-6 h-4 w-40 rounded-full" />
                <Bone className="mt-7 h-10 w-32 rounded-full" />
                <Bone className="mt-9 h-14 w-48 rounded-full" />
                <Bone className="mt-10 h-56 rounded-[2rem]" />
            </div>
        </div>
    ),
    offers: () => <><Heading /><Blocks className="min-h-60" /></>,
    reviews: () => <><Heading /><Blocks className="min-h-64" /></>,
    cart: () => <><Heading /><CartSkeleton /></>,
}

// Lies over the page that is left, below the menu. That page stays as it is, so "back" returns
// to the same place on it.
export default function PlayfulSkeleton({ name }) {
    const Page = pages[name]
    return (
        <div role="status" aria-label="Loading" className="fixed inset-0 z-20 overflow-hidden bg-play-cream pt-24">
            <div className={`${wrap} ${name === 'home' ? '' : 'pt-8'}`}><Page /></div>
        </div>
    )
}
