'use client'
import { useEffect, useState } from "react"
import Avatar from "@/components/Avatar"
import Drawer, { Fact } from "@/components/dashboard/Drawer"
import StatusPill from "@/components/dashboard/StatusPill"
import { api } from "@/lib/api"
import { formatMoney } from "@/lib/money"

// customer is a row of the list; the contact and recent orders are loaded here.
const CustomerDrawer = ({ customer, onClose }) => {

    const [data, setData] = useState(null)
    const [failed, setFailed] = useState('')

    useEffect(() => {
        api(`/api/vendor/customers/${customer.id}`).then(setData).catch((error) => setFailed(error.message))
    }, [customer.id])

    const { contact, recentOrders } = data || {}

    return (
        <Drawer title={customer.name} onClose={onClose}>
            <div className="flex items-center gap-3">
                <Avatar src={customer.image} name={customer.name} size={40} />
                <div className="min-w-0">
                    {customer.email && <a href={`mailto:${customer.email}`} className="block truncate font-medium text-green-700 hover:underline">{customer.email}</a>}
                    {contact && <p>{[contact.phone, contact.city, contact.country].filter(Boolean).join(', ')}</p>}
                </div>
            </div>
            <dl className="mt-6 grid grid-cols-3 gap-4">
                <Fact label="Orders">{customer.orders}</Fact>
                <Fact label="Spent">{formatMoney(customer.spent, customer.currency)}</Fact>
                <Fact label="Last order">{new Date(customer.lastOrderAt).toLocaleDateString()}</Fact>
            </dl>
            {customer.otherCurrencyOrders > 0 && <p className="mt-2 text-xs text-slate-400">{customer.otherCurrencyOrders} more in other currencies</p>}

            {failed && <p className="mt-6 text-slate-400">{failed}</p>}
            {recentOrders && (
                <section className="mt-6 border-t border-slate-100 pt-5">
                    <h3 className="font-medium text-slate-800">Recent orders</h3>
                    <ul className="mt-3 divide-y divide-slate-100">
                        {recentOrders.map((order) => (
                            <li key={order.id} className="flex items-center justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <p className="text-slate-800">{new Date(order.createdAt).toLocaleDateString()}</p>
                                    <p className="truncate text-xs text-slate-400">{order.id}</p>
                                </div>
                                <div className="flex shrink-0 items-center gap-3">
                                    <span className="font-medium text-slate-800">{formatMoney(order.total, order.currency)}</span>
                                    <StatusPill value={order.status} />
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </Drawer>
    )
}

export default CustomerDrawer
