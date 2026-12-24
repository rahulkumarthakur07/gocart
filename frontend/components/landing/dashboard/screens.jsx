'use client'
import { useState } from 'react'
import { ArrowLeft, Banknote, ChevronRight, Link2, MapPin, Minus, Plus, Users } from 'lucide-react'
import { directVisits, sampleCustomers } from './data'
import { Bars, Drawing, Figures, Filters, Initials, OnOff, Panel, SalesPanel, Status, Stock, Switch, lowAt, money, panel, small, statuses, textLink } from './pieces'

const main = 'inline-flex min-h-10 items-center justify-center rounded-lg bg-green-700 px-4 font-medium text-white transition hover:bg-green-800 active:scale-95'
const row = 'flex items-center gap-3 px-4 py-3'
const count = (list, test) => list.filter(test).length
const runningOut = ({ stock }) => stock <= lowAt
const totalOf = (order, products) => order.items.reduce((total, [id, quantity]) => total + products.find((product) => product.id === id).price * quantity, order.delivery)

export const waitingOrders = (orders) => count(orders, ({ status }) => status < 2)
export const lowProducts = (products) => count(products, runningOut)

export const Home = ({ orders, products, addStock, go }) => {
    const low = products.filter(runningOut)
    const waiting = [
        ['New orders', 'Start packing', count(orders, ({ status }) => status === 0), 'Orders'],
        ['Being packed', 'Hand to a courier', count(orders, ({ status }) => status === 1), 'Orders'],
        ['With the courier', 'Mark as delivered', count(orders, ({ status }) => status === 2), 'Orders'],
        ['Products running out', 'Add stock', low.length, 'Inventory'],
    ]
    return (
        <div className='grid gap-4 xl:grid-cols-[1fr_17rem]'>
            <SalesPanel />
            <Panel title='Waiting for you' className='flex flex-col max-xl:order-first'>
                <ul className='grid flex-1 divide-y divide-slate-200'>
                    {waiting.map(([label, todo, number, page]) => (
                        <li key={label} className='grid'>
                            <button type='button' onClick={() => go(page)} className='flex items-center gap-4 px-4 py-3 text-left hover:bg-slate-50'>
                                <strong className='w-8 text-2xl font-semibold text-slate-800 tabular-nums'>{number}</strong>
                                <span className='flex-1'><span className='block text-slate-800'>{label}</span><span className='block text-xs'>{number ? todo : 'All done'}</span></span>
                                <ChevronRight size={16} />
                            </button>
                        </li>
                    ))}
                </ul>
            </Panel>
            <Panel title='Latest orders' action={<button type='button' onClick={() => go('Orders')} className={textLink}>See all orders</button>}>
                <ul className='divide-y divide-slate-200'>
                    {orders.slice(0, 4).map((order) => (
                        <li key={order.id} className={row}>
                            <Initials name={order.name} />
                            <div className='min-w-0 flex-1'><p className='truncate font-medium text-slate-800'>{order.name}</p><p className='text-xs'>{order.at}</p></div>
                            <span className='flex sm:w-28'><Status value={order.status} /></span>
                            <span className='text-right font-semibold text-slate-800 tabular-nums sm:w-20'>{money(totalOf(order, products))}</span>
                        </li>
                    ))}
                </ul>
            </Panel>
            <Panel title='Running out' action={<button type='button' onClick={() => go('Inventory')} className={textLink}>Inventory</button>}>
                {low.length ? (
                    <ul className='divide-y divide-slate-200'>
                        {low.slice(0, 4).map((product) => (
                            <li key={product.id} className={row}>
                                <Drawing product={product} />
                                <div className='min-w-0 flex-1'><p className='truncate font-medium text-slate-800'>{product.name}</p><p className='text-xs'>{product.stock ? `${product.stock} left` : 'Out of stock'}</p></div>
                                <button type='button' onClick={() => addStock(product.id, 10)} aria-label={`Add 10 ${product.name}`} className={`${small} shrink-0`}>Add 10</button>
                            </li>
                        ))}
                    </ul>
                ) : <p className='px-4 py-12 text-center'>Every product has enough stock.</p>}
            </Panel>
        </div>
    )
}

const nextStep = [['Next: get the parcel ready.', 'Start packing'], ['Next: hand it to a courier.', 'Mark as shipped'], ['The courier has the parcel.', 'Mark as delivered']]

const Order = ({ order, products, onNext, onBack }) => {
    const step = nextStep[order.status]
    return (
        <section aria-label={`Order ${order.id}`} className={panel}>
            <div className='space-y-4 border-b border-slate-200 p-4'>
                <div className='flex flex-wrap items-center gap-3'>
                    <button type='button' onClick={onBack} aria-label='Back to the list' className={`${small} px-2.5! lg:hidden`}><ArrowLeft size={16} /></button>
                    <h4 className='text-xl font-semibold text-slate-800'>#{order.id}</h4>
                    <Status value={order.status} />
                    <span>{order.at}</span>
                </div>
                <ol className='grid grid-cols-4 gap-1.5 text-xs'>
                    {statuses.map((name, index) => <li key={name} aria-current={index === order.status ? 'step' : undefined} className={`border-t-4 pt-2 ${index <= order.status ? 'border-green-600' : 'border-slate-200'} ${index === order.status ? 'font-semibold text-green-800' : ''}`}>{name}</li>)}
                </ol>
                <div className='flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-lg bg-green-50 p-3 text-green-800'>
                    <p>{step ? step[0] : 'Delivered. Nothing left to do.'}</p>
                    {step && <button type='button' onClick={() => onNext(order.id)} className={main}>{step[1]}</button>}
                </div>
            </div>
            <div className='grid gap-6 p-4 md:grid-cols-[1.5fr_1fr]'>
                <div className='space-y-3'>
                    {order.items.map(([id, quantity]) => {
                        const product = products.find((item) => item.id === id)
                        return (
                            <div key={id} className='flex items-center gap-3'>
                                <Drawing product={product} />
                                <div className='min-w-0 flex-1'><p className='font-medium text-slate-800'>{product.name}</p><p className='text-xs tabular-nums'>{quantity} × {money(product.price)}</p></div>
                                <span className='font-semibold text-slate-800 tabular-nums'>{money(product.price * quantity)}</span>
                            </div>
                        )
                    })}
                    <dl className='grid grid-cols-[1fr_auto] gap-y-1.5 border-t border-slate-200 pt-3 tabular-nums'>
                        <dt>Delivery</dt><dd className='text-right'>{order.delivery ? money(order.delivery) : 'Free'}</dd>
                        <dt className='text-base font-semibold text-slate-800'>Total</dt><dd className='text-right text-base font-semibold text-slate-800'>{money(totalOf(order, products))}</dd>
                    </dl>
                </div>
                <div>
                    <h5 className='font-semibold text-slate-800'>Deliver to</h5>
                    <ul className='mt-3 space-y-3 [&_svg]:mt-0.5 [&_svg]:shrink-0 [&>li]:flex [&>li]:gap-2.5'>
                        <li className='font-medium text-slate-800'><Users size={16} />{order.name}</li>
                        <li><MapPin size={16} />{order.address}</li>
                        <li><Banknote size={16} />Cash on delivery</li>
                        <li><Link2 size={16} />{order.from ? `Came from ${order.from}` : 'Direct visit'}</li>
                    </ul>
                </div>
            </div>
        </section>
    )
}

export const Orders = ({ orders, products, onNext }) => {
    const [filter, setFilter] = useState('All')
    // On a phone the list and the order take turns; on a wide screen the first order is open.
    const [openId, setOpenId] = useState(null)

    const shown = orders.filter(({ status }) => filter === 'All' || statuses[status] === filter)
    const order = orders.find(({ id }) => id === openId)
    const first = order || shown[0]

    return (
        <div className='space-y-4'>
            <Filters value={filter} onChange={(name) => { setFilter(name); setOpenId(null) }} options={[['All', orders.length], ...statuses.map((name, index) => [name, count(orders, ({ status }) => status === index)])]} />
            {first ? (
                <div className='grid items-start gap-4 lg:grid-cols-[17rem_1fr]'>
                    <ul className={`${panel} divide-y divide-slate-200 overflow-hidden ${order ? 'max-lg:hidden' : ''}`}>
                        {shown.map((item) => (
                            <li key={item.id}>
                                <button type='button' aria-pressed={item === first} onClick={() => setOpenId(item.id)} className={`grid w-full grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 px-4 py-3 text-left ${item === first ? 'lg:bg-green-50 lg:shadow-[inset_3px_0_0_var(--color-green-600)]' : 'hover:bg-slate-50'}`}>
                                    <span className='font-medium text-slate-800'>{item.name}</span>
                                    <span className='text-right font-semibold text-slate-800 tabular-nums'>{money(totalOf(item, products))}</span>
                                    <span className='text-xs'>#{item.id}, {item.at.split(',')[0]}</span>
                                    <Status value={item.status} />
                                </button>
                            </li>
                        ))}
                    </ul>
                    <div className={order ? '' : 'max-lg:hidden'}><Order order={first} products={products} onNext={(id) => { setOpenId(id); onNext(id) }} onBack={() => setOpenId(null)} /></div>
                </div>
            ) : <p className={`${panel} px-4 py-16 text-center`}>No orders here.</p>}
        </div>
    )
}

const Name = ({ product, className = '' }) => (
    <div className={`flex min-w-0 flex-1 items-center gap-3 ${className}`}>
        <Drawing product={product} />
        <div className='min-w-0'><p className='font-medium text-slate-800'>{product.name}</p><p className='text-xs'>{product.sku}</p></div>
    </div>
)

// The lists stay short, so that the page does not become long.
const most = 8

export const Products = ({ products, onLive }) => {
    const [filter, setFilter] = useState('All')
    const tests = { All: () => true, Published: ({ live }) => live, Hidden: ({ live }) => !live }
    // In the order they were added, so that hiding one does not move the rest.
    const shown = [...products].reverse().filter(tests[filter]).slice(0, most)
    return (
        <div className='space-y-4'>
            <Filters value={filter} onChange={setFilter} options={Object.entries(tests).map(([name, test]) => [name, count(products, test)])} />
            <ul className={`${panel} divide-y divide-slate-200`}>
                {shown.map((product) => (
                    <li key={product.id} className={row}>
                        <Name product={product} />
                        <span className='flex w-28 max-md:hidden'><Stock left={product.stock} /></span>
                        <span className='text-right tabular-nums sm:w-20'><b className='block font-semibold text-slate-800'>{money(product.price)}</b><s className='text-xs'>{money(product.mrp)}</s></span>
                        <Switch on={product.live} label={`Show ${product.name} in the store`} onChange={() => onLive(product.id)} />
                    </li>
                ))}
                {!shown.length && <li className='px-4 py-16 text-center'>No products here.</li>}
            </ul>
        </div>
    )
}

export const Inventory = ({ products, addStock }) => {
    const [filter, setFilter] = useState('All')
    const tests = { All: () => true, 'Out of stock': ({ stock }) => !stock, 'Low stock': ({ stock }) => stock > 0 && stock <= lowAt, 'In stock': ({ stock }) => stock > lowAt }
    const shown = products.filter(tests[filter]).slice(0, most)
    return (
        <div className='space-y-4'>
            <Figures items={[
                ['Items in stock', products.reduce((total, { stock }) => total + stock, 0), `across ${products.length} products`],
                ['Stock value', money(products.reduce((total, { stock, price }) => total + stock * price, 0)), 'at selling prices'],
                ['Low stock', count(products, tests['Low stock']), `${lowAt} or fewer left`],
                ['Out of stock', count(products, tests['Out of stock']), 'nothing left to sell'],
            ]} />
            <Filters value={filter} onChange={setFilter} options={Object.entries(tests).map(([name, test]) => [name, count(products, test)])} />
            <ul className={`${panel} divide-y divide-slate-200`}>
                {shown.map((product) => (
                    <li key={product.id} className={`${row} max-sm:flex-wrap`}>
                        <Name product={product} className='max-sm:basis-full' />
                        <span className='flex w-28 max-sm:w-auto max-sm:pl-13'><Stock left={product.stock} /></span>
                        <span className='flex items-center rounded-lg border border-slate-300 max-sm:ml-auto'>
                            <button type='button' aria-label={`One less ${product.name}`} disabled={!product.stock} onClick={() => addStock(product.id, -1)} className='grid size-9 place-items-center hover:text-green-700 disabled:opacity-40'><Minus size={15} /></button>
                            <b className='w-9 text-center font-semibold text-slate-800 tabular-nums'>{product.stock}</b>
                            <button type='button' aria-label={`One more ${product.name}`} onClick={() => addStock(product.id, 1)} className='grid size-9 place-items-center hover:text-green-700'><Plus size={15} /></button>
                        </span>
                    </li>
                ))}
                {!shown.length && <li className='px-4 py-16 text-center'>No products here.</li>}
            </ul>
        </div>
    )
}

export const Customers = () => {
    const [filter, setFilter] = useState('All')
    const tests = { All: () => true, 'Came back': ({ orders }) => orders > 1, 'Ordered once': ({ orders }) => orders === 1 }
    return (
        <div className='space-y-4'>
            <Filters value={filter} onChange={setFilter} options={Object.entries(tests).map(([name, test]) => [name, count(sampleCustomers, test)])} />
            <ul className={`${panel} divide-y divide-slate-200`}>
                {sampleCustomers.filter(tests[filter]).map((customer) => (
                    <li key={customer.name} className={row}>
                        <Initials name={customer.name} />
                        <div className='min-w-0 flex-1'><p className='font-medium text-slate-800'>{customer.name}</p><p className='text-xs'>{customer.area}</p></div>
                        <span className='w-36 max-md:hidden'>Last order {customer.last}</span>
                        <span className='text-right tabular-nums sm:w-24'><b className='block font-semibold text-slate-800'>{money(customer.spent)}</b><span className='text-xs'>{customer.orders} {customer.orders === 1 ? 'order' : 'orders'}</span></span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export const Analytics = ({ links }) => {
    const sources = [...links.filter(({ orders }) => orders), { name: 'Direct visit', ...directVisits }].sort((a, b) => b.sales - a.sales)
    const steps = [['Visited your store', 2531], ['Looked at a product', 1797], ['Placed an order', 88]]
    return (
        <div className='grid gap-4 md:grid-cols-2'>
            <div className='min-w-0 md:col-span-2'><SalesPanel /></div>
            <Panel title='Where sales came from'><Bars rows={sources.map(({ name, orders, sales }) => [name, `${orders} orders`, money(sales), sales / sources[0].sales * 100])} /></Panel>
            <Panel title='From visit to order'><Bars rows={steps.map(([name, people]) => [name, '', people.toLocaleString('en-US'), people / steps[0][1] * 100])} /></Panel>
        </div>
    )
}

export const Marketing = ({ links, onLink }) => {
    const total = (key) => links.reduce((sum, link) => sum + link[key], 0)
    return (
        <div className='space-y-4'>
            <Figures items={[
                ['Links', links.length, `${count(links, ({ on }) => on)} active`],
                ['Clicks', total('clicks').toLocaleString('en-US'), 'on all links'],
                ['Orders', total('orders'), 'came from a link'],
                ['Sales', money(total('sales')), 'from those orders'],
            ]} />
            <ul className={`${panel} divide-y divide-slate-200`}>
                {links.map((link) => (
                    <li key={link.name} className={`${row} max-sm:flex-wrap`}>
                        <div className='min-w-0 flex-1 max-sm:basis-full'><p className='font-medium text-slate-800'>{link.name}</p><p className='text-xs'>Opens {link.opens}</p></div>
                        <span className='tabular-nums sm:w-20 sm:text-right'><b className='font-semibold text-slate-800'>{link.clicks}</b> clicks</span>
                        <span className='tabular-nums sm:w-20 sm:text-right'><b className='font-semibold text-slate-800'>{link.orders}</b> orders</span>
                        <span className='flex w-20 sm:ml-4'><OnOff on={link.on} /></span>
                        <span className='flex max-sm:ml-auto'><Switch on={link.on} label={`${link.name} link`} onChange={() => onLink(link.name)} /></span>
                    </li>
                ))}
            </ul>
        </div>
    )
}
