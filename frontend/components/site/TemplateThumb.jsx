import ProductImage from "@/components/ProductImage"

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
    'play-bar': () => <div className="-mx-2 -mt-2 h-1.5 bg-play-violet" />,
    'play-nav': () => <div className="flex items-center justify-between rounded-full bg-white px-1.5 py-1"><div className="h-1.5 w-1.5 rounded-full bg-play-yellow" /><div className="h-1.5 w-4 rounded-full bg-play-ink" /></div>,
    'play-hero': () => <div className="flex h-12 items-center justify-between rounded-lg bg-play-yellow px-2"><div className="flex flex-col gap-1"><div className="h-1.5 w-12 rounded-full bg-play-ink" /><div className="h-1.5 w-8 rounded-full bg-play-violet" /></div><div className="h-10 w-10 shrink-0 rounded-full bg-play-lilac" /></div>,
    'play-categories': () => <div className="flex justify-between">{['bg-play-peach', 'bg-play-yellow', 'bg-play-mint', 'bg-play-lilac', 'bg-play-pink', 'bg-play-mist'].map((color) => <div key={color} className={`h-4 w-4 rounded-full ${color}`} />)}</div>,
    'play-products': () => <div className="grid grid-cols-4 gap-1">{['bg-play-peach', 'bg-play-mint', 'bg-play-pink', 'bg-play-mist'].map((color) => <div key={color} className={`h-6 rounded ${color}`} />)}</div>,
    'play-promo': () => <div className="h-6 rounded-lg bg-play-lilac" />,
    'play-collections': () => <div className="grid grid-cols-2 gap-1"><div className="h-6 rounded-lg bg-play-peach" /><div className="h-6 rounded-lg bg-play-mint" /></div>,
    'play-footer': () => <div className="-mx-2 -mb-2 mt-auto h-5 bg-play-ink" />,
}

// The template's own picture, or a sketch of its sections.
const TemplateThumb = ({ template, page, className = '' }) => (
    <div className={`overflow-hidden rounded-lg border border-slate-100 bg-white ${className}`}>
        {template.thumbnail ? <ProductImage src={template.thumbnail} width={400} height={300} className="h-full w-full object-cover object-top" /> : (
            <div aria-hidden="true" className={`flex flex-col gap-1.5 p-2 ${page?.theme === 'playful' ? 'bg-play-cream' : ''}`}>
                {(page?.sections || []).map(({ id, type, props }) => {
                    const Shape = shapes[type]
                    return Shape && <Shape key={id} {...props} />
                })}
            </div>
        )}
    </div>
)

export default TemplateThumb
