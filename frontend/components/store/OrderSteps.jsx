export const FLOW = ['ORDER_PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED']
const names = ['Placed', 'Processing', 'Shipped', 'Delivered']

// How far an order is. Not for cancelled ones.
const OrderSteps = ({ status }) => {
    const at = FLOW.indexOf(status)
    return (
        <ol aria-label="Progress" className="mt-1 grid grid-cols-4 px-5 pb-5 text-sm text-slate-500">
            {names.map((name, index) => {
                const done = index <= at
                return (
                    <li key={name} aria-current={index === at ? 'step' : undefined} className={`relative leading-snug ${done ? 'text-slate-800' : ''} ${index === at ? 'font-medium text-green-800' : ''}`}>
                        <span className={`mb-2.5 mr-1 block h-1.5 rounded-[3px] ${done ? 'bg-green-600' : 'bg-slate-200'}`} />
                        {name}
                    </li>
                )
            })}
        </ol>
    )
}

export default OrderSteps
