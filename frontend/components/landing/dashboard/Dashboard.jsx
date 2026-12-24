'use client'
import { Boxes, ChartNoAxesColumn, Check, Package, ShoppingBag } from 'lucide-react'
import { useDefaultCurrency } from '@/lib/features/currency/currencySlice'
import { formatMoney } from '@/lib/money'
import { Heading } from '../parts'
import { days, directVisits, sampleLinks, sampleOrders, sampleProducts } from './data'
import { Bars, Drawing, Initials, Status, Stock, lowAt, panel } from './pieces'

const row = 'flex items-center gap-3 px-4 py-3'
const count = (list, test) => list.filter(test).length
const whole = (value) => Math.round(value).toLocaleString('en-US')
const sum = (list) => list.reduce((total, value) => total + value, 0)
const totalOf = (order, products) => order.items.reduce((total, [id, quantity]) => total + products.find((product) => product.id === id).price * quantity, order.delivery)
const showProduct = (id) => sampleProducts.find((product) => product.id === id)

const ShowRows = ({ children }) => <ul className={`${panel} divide-y divide-slate-200`}>{children}</ul>
const ShowText = ({ title, note }) => (
    <div className='min-w-0 flex-1'>
        <p className='truncate font-medium text-slate-800'>{title}</p>
        <p className='truncate text-xs'>{note}</p>
    </div>
)
const ShowFigures = ({ items }) => (
    <div className={`${panel} grid grid-cols-3 overflow-hidden`}>
        {items.map(([label, value]) => (
            <div key={label} className='-ml-px border-l border-slate-200 p-3 sm:p-4'>
                <p className='text-xs'>{label}</p>
                <p className='text-lg font-semibold text-slate-800 tabular-nums sm:text-xl'>{value}</p>
            </div>
        ))}
    </div>
)

const ShowOrders = ({ money }) => (
    <ShowRows>
        {sampleOrders.slice(0, 4).map((order, index) => (
            <li key={order.id} className={row}>
                <Initials name={order.name} />
                <ShowText title={order.name} note={`#${order.id}, ${order.address}`} />
                <div className='text-right'>
                    <p className='mb-1 font-semibold text-slate-800 tabular-nums'>{money(totalOf(order, sampleProducts))}</p>
                    <Status value={index} />
                </div>
            </li>
        ))}
    </ShowRows>
)

const ShowProducts = ({ money }) => (
    <ShowRows>
        {[[14, true], [1, true], [16, true], [4, false]].map(([id, on]) => {
            const product = showProduct(id)
            return (
                <li key={id} className={row}>
                    <Drawing product={product} />
                    <ShowText title={product.name} note={`${product.stock} in stock`} />
                    <span className='font-semibold text-slate-800 tabular-nums'>{money(product.price)}</span>
                    <span className={`relative h-6 w-10 shrink-0 rounded-full ${on ? 'bg-green-600' : 'bg-slate-300'}`}>
                        <span className={`absolute top-1 left-1 size-4 rounded-full bg-white ${on ? 'translate-x-4' : ''}`} />
                    </span>
                </li>
            )
        })}
    </ShowRows>
)

const ShowInventory = () => (
    <div className='space-y-4'>
        <ShowFigures items={[
            ['In stock', count(sampleProducts, ({ stock }) => stock > lowAt)],
            ['Low stock', count(sampleProducts, ({ stock }) => stock > 0 && stock <= lowAt)],
            ['Out of stock', count(sampleProducts, ({ stock }) => !stock)],
        ]} />
        <ShowRows>
            {[6, 15, 5, 8].map((id) => {
                const product = showProduct(id)
                return (
                    <li key={id} className={row}>
                        <Drawing product={product} />
                        <ShowText title={product.name} note={`${product.stock} left`} />
                        <Stock left={product.stock} />
                    </li>
                )
            })}
        </ShowRows>
    </div>
)

const ShowAnalytics = ({ money }) => {
    const top = Math.max(...days.sales)
    const path = days.sales.map((value, index) => `${index ? 'L' : 'M'}${(index / 29 * 100).toFixed(2)} ${(100 - value / top * 96).toFixed(2)}`).join('')
    const sources = [...sampleLinks, { name: 'Direct visit', ...directVisits }].sort((a, b) => b.sales - a.sales).slice(0, 3)

    return (
        <div className='space-y-4'>
            <ShowFigures items={[['Sales', money(Math.round(sum(days.sales)), true)], ['Orders', whole(sum(days.orders))], ['Visitors', whole(sum(days.visitors))]]} />
            <div className={`${panel} p-4`}>
                <p className='text-xs'>Sales per day, last 30 days</p>
                <svg viewBox='0 0 100 100' preserveAspectRatio='none' fill='none' className='mt-3 h-28 w-full'>
                    <path d={`${path}V100H0Z`} className='fill-green-600/10' />
                    <path d={path} strokeWidth='2' strokeLinejoin='round' vectorEffect='non-scaling-stroke' className='stroke-green-600' />
                </svg>
            </div>
            <div className={panel}><Bars rows={sources.map(({ name, orders, sales }) => [name, `${orders} orders`, money(sales), sales / sources[0].sales * 100])} /></div>
        </div>
    )
}

const menus = [
    { name: 'Orders', icon: ShoppingBag, Art: ShowOrders, look: 'bg-green-100', title: 'Every order in one list', points: ['See who ordered, where it goes and what it comes to', 'Move each order from placed to delivered', 'Know which link brought the customer'] },
    { name: 'Products', icon: Package, Art: ShowProducts, look: 'bg-orange-100', title: 'Your shelf, always up to date', points: ['Keep pictures, prices and stock together', 'Show or hide a product with one switch', 'See at a glance what is on sale in your store'] },
    { name: 'Inventory', icon: Boxes, Art: ShowInventory, look: 'bg-sky-100', title: 'Restock before you run out', points: ['See what is low and what is already gone', 'Add stock as soon as it arrives', 'Know what your stock is worth'] },
    { name: 'Analytics', icon: ChartNoAxesColumn, Art: ShowAnalytics, look: 'bg-green-100', title: 'Know what is working', points: ['Follow sales, orders and visitors day by day', 'Compare the last 30 days with the 30 before', 'Find the links that bring in the most sales'] },
]

const ShowMenu = ({ menu: { name, icon: Icon, Art, look, title, points }, flip, money }) => {
    const text = (
        <div className='min-w-0'>
            <p className='flex items-center gap-2 font-medium text-green-700'><Icon size={18} /> {name}</p>
            <h3 className='mt-3 text-2xl font-semibold tracking-tight text-balance text-slate-800 sm:text-3xl'>{title}</h3>
            <ul className='mt-5 space-y-3 text-slate-700'>
                {points.map((point) => (
                    <li key={point} className='flex items-start gap-3'>
                        <Check size={18} className='mt-1 shrink-0 text-green-700' />
                        <span>{point}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
    const art = (
        <div aria-hidden='true' className={`pointer-events-none min-w-0 rounded-3xl p-4 select-none sm:p-8 ${look} ${flip ? 'max-lg:order-2' : ''}`}>
            <div className='dash overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-600 shadow-xl shadow-green-950/10'>
                <div className='flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3'>
                    <p className='flex items-center gap-2 text-base font-semibold text-slate-800'><Icon size={18} className='text-green-700' /> {name}</p>
                    <p className='text-xs'>Tech Bazaar</p>
                </div>
                <div className='p-3 sm:p-5'><Art money={money} /></div>
            </div>
        </div>
    )
    return (
        <div className={`grid items-center gap-8 lg:gap-16 ${flip ? 'lg:grid-cols-[1.15fr_1fr]' : 'lg:grid-cols-[1fr_1.1fr]'}`}>
            {flip ? <>{art}{text}</> : <>{text}{art}</>}
        </div>
    )
}

// Stills of the seller dashboard with a sample store. Nothing is saved.
const Dashboard = () => {
    const currency = useDefaultCurrency()
    const money = (value, wholeAmount) => wholeAmount ? formatMoney(Math.round(value), currency) : formatMoney(value, currency)

    return (
        <section id='dashboard' className='mx-auto max-w-7xl scroll-mt-4 px-6 pt-20 sm:pt-28'>
            <Heading title='This is the dashboard you get'>Orders, products, stock and sales each have their own page. Here is what you can do on each one.</Heading>
            <div className='mt-12 grid gap-14 lg:gap-24'>
                {menus.map((menu, index) => <ShowMenu key={menu.name} menu={menu} flip={index % 2 === 1} money={money} />)}
            </div>
            <p className='mt-8 text-sm text-slate-600'>Sample store with example names and numbers.</p>
        </section>
    )
}

export default Dashboard
