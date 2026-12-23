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
}

// The template's own picture, or a sketch of its sections.
const TemplateThumb = ({ template, page, className = '' }) => (
    <div className={`overflow-hidden rounded-lg border border-slate-100 bg-white ${className}`}>
        {template.thumbnail ? <ProductImage src={template.thumbnail} width={400} height={300} className="h-full w-full object-cover object-top" /> : (
            <div aria-hidden="true" className="flex flex-col gap-1.5 p-2">
                {(page?.sections || []).map(({ id, type, props }) => {
                    const Shape = shapes[type]
                    return Shape && <Shape key={id} {...props} />
                })}
            </div>
        )}
    </div>
)

export default TemplateThumb
