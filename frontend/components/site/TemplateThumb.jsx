import ProductImage from "@/components/ProductImage"
import { clothStyle } from "@/lib/weave"

const bar = "rounded-sm bg-slate-200"
const Cards = ({ count, height }) => <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}>{Array(count).fill('').map((_, i) => <div key={i} className={`${bar} ${height}`} />)}</div>
const shapes = {
    header: () => <div className="flex items-center gap-1"><div className="h-2.5 w-2.5 rounded-sm bg-green-500" /><div className={`${bar} h-1.5 w-8`} /></div>,
    hero: () => <div className="flex h-10 flex-col justify-center gap-1 rounded-sm bg-green-200 px-2"><div className="h-1.5 w-12 rounded-sm bg-white" /><div className="h-1 w-8 rounded-sm bg-white" /></div>,
    about: () => <div className="flex flex-col gap-1"><div className={`${bar} h-1 w-full`} /><div className={`${bar} h-1 w-2/3`} /></div>,
    offers: () => <div className="h-2 w-1/2 rounded-full bg-green-100" />,
    categories: () => <div className="flex gap-1">{[1, 2, 3, 4].map((i) => <div key={i} className={`${bar} h-2 w-4`} />)}</div>,
    featured: () => <Cards count={4} height="h-5" />,
    products: ({ density }) => density === 'dense' ? <><Cards count={6} height="h-3.5" /><Cards count={6} height="h-3.5" /></> : <Cards count={4} height="h-5" />,
    contact: () => <div className={`${bar} h-3 w-full opacity-60`} />,
    footer: () => <div className={`${bar} h-1 w-1/3`} />,
    announcement: () => <div className="-mx-2 -mt-2 h-1.5 bg-slate-700" />,
    banner: () => <div className="h-6 rounded-sm bg-green-100" />,
    'best-sellers': () => <Cards count={4} height="h-5" />,
    'new-arrivals': () => <Cards count={4} height="h-5" />,
    collection: () => <Cards count={4} height="h-5" />,
    gallery: () => <Cards count={3} height="h-6" />,
    testimonials: () => <Cards count={3} height="h-3.5" />,
    newsletter: () => <div className={`${bar} h-4 w-full opacity-60`} />,
    text: () => <div className="flex flex-col gap-1"><div className={`${bar} h-1 w-1/2`} /><div className={`${bar} h-1 w-full`} /></div>,
    image: () => <div className={`${bar} h-8 w-full`} />,
    social: () => <div className="flex gap-1">{[1, 2, 3].map((i) => <div key={i} className={`${bar} h-2 w-4`} />)}</div>,
    free: ({ place }) => place === 'header' ? <div className="flex items-center justify-between"><div className="h-2 w-8 rounded-sm bg-slate-400" /><div className={`${bar} h-1.5 w-10`} /></div>
        : place === 'footer' ? <div className="-mx-2 -mb-2 mt-auto h-3 bg-slate-300" />
            : <div className="grid h-8 grid-cols-3 gap-1"><div className="col-span-2 rounded-sm bg-green-100" /><div className="grid gap-1"><div className={bar} /><div className={bar} /></div></div>,
    'play-bar': () => <div className="-mx-2 -mt-2 h-1.5 bg-play-violet" />,
    'play-nav': () => <div className="flex items-center justify-between rounded-full bg-white px-1.5 py-1"><div className="h-1.5 w-1.5 rounded-full bg-play-yellow" /><div className="h-1.5 w-4 rounded-full bg-play-ink" /></div>,
    'play-hero': () => <div className="flex h-12 items-center justify-between rounded-lg bg-play-yellow px-2"><div className="flex flex-col gap-1"><div className="h-1.5 w-12 rounded-full bg-play-ink" /><div className="h-1.5 w-8 rounded-full bg-play-violet" /></div><div className="h-10 w-10 shrink-0 rounded-full bg-play-lilac" /></div>,
    'play-categories': () => <div className="flex justify-between">{['bg-play-peach', 'bg-play-yellow', 'bg-play-mint', 'bg-play-lilac', 'bg-play-pink', 'bg-play-mist'].map((color) => <div key={color} className={`h-4 w-4 rounded-full ${color}`} />)}</div>,
    'play-products': () => <div className="grid grid-cols-4 gap-1">{['bg-play-peach', 'bg-play-mint', 'bg-play-pink', 'bg-play-mist'].map((color) => <div key={color} className={`h-6 rounded ${color}`} />)}</div>,
    'play-promo': () => <div className="h-6 rounded-lg bg-play-lilac" />,
    'play-collections': () => <div className="grid grid-cols-2 gap-1"><div className="h-6 rounded-lg bg-play-peach" /><div className="h-6 rounded-lg bg-play-mint" /></div>,
    'loom-nav': () => <div className="-mx-2 -mt-2"><div className="h-1.5 bg-(image:--loom-weave) bg-size-[12px]" /><div className="flex justify-between px-2 pt-1"><div className="h-1.5 w-8 bg-loom-cloth" /><div className="h-1.5 w-4 bg-loom-accent" /></div></div>,
    'loom-hero': () => <div className="-mx-2 grid h-16 grid-cols-[1.2fr_1fr] bg-loom-cloth"><div className="flex flex-col justify-end gap-1 p-2"><div className="h-1.5 w-14 bg-white" /><div className="h-1.5 w-9 bg-loom-thread" /></div><div className="bg-(image:--loom-weave) bg-size-[24px] p-2"><div className="mx-auto h-full w-9 bg-loom-pale" /></div></div>,
    'loom-categories': () => <div className="-mx-2 -mt-1.5 grid grid-cols-5">{['bg-loom-accent', 'bg-loom-thread', 'bg-loom-cloth', 'bg-loom-pale', 'bg-loom-accent'].map((color, index) => <div key={index} className={`h-7 ${color}`} />)}</div>,
    'loom-products': () => <div className="grid grid-cols-4 gap-1">{[1, 2, 3, 4].map((index) => <div key={index} className="h-7 bg-loom-pale" />)}</div>,
    'loom-offer': () => <div className="-mx-2 flex h-8 items-center justify-center bg-(image:--loom-weave) bg-size-[24px]"><div className="h-4 w-16 bg-white" /></div>,
    'loom-footer': () => <div className="-mx-2 -mb-2 mt-auto h-5 bg-loom-cloth" />,
    'play-footer': () => <div className="-mx-2 -mb-2 mt-auto h-5 bg-play-ink" />,
}

// The template's own picture, or a sketch of its sections.
const TemplateThumb = ({ template, page, className = '' }) => (
    <div className={`overflow-hidden rounded-lg border border-slate-100 bg-white ${className}`}>
        {template.thumbnail ? <ProductImage src={template.thumbnail} width={400} height={300} className="h-full w-full object-cover object-top" /> : (
            <div aria-hidden="true" style={page?.theme === 'loom' ? clothStyle(template.name) : undefined} className={`flex flex-col gap-1.5 p-2 ${{ playful: 'bg-play-cream', loom: 'bg-loom-paper' }[page?.theme] || ''}`}>
                {(page?.sections || []).map(({ id, type, props }) => {
                    const Shape = shapes[type]
                    return Shape && <Shape key={id} {...props} />
                })}
            </div>
        )}
    </div>
)

export default TemplateThumb
