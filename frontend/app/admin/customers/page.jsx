'use client'
import Avatar from "@/components/Avatar"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { useDefaultCurrency } from "@/lib/features/currency/currencySlice"
import { useList } from "@/lib/list"
import { formatMoney } from "@/lib/money"

const columns = [
    { label: 'Customer', sort: 'name' },
    { label: 'Orders', sort: 'orders', desc: true },
    { label: 'Spent', sort: 'spent', desc: true },
    { label: 'Last order', sort: 'lastOrder', desc: true, className: 'hidden md:table-cell' },
    { label: 'Email', className: 'hidden md:table-cell' },
]
const filters = [
    { name: 'show', label: 'All customers', options: [{ value: 'ordered', label: 'Has ordered' }, { value: 'none', label: 'No orders yet' }, { value: 'recent', label: 'Ordered in the last 30 days' }, { value: 'repeat', label: 'Repeat customers' }] },
    { name: 'verified', label: 'Any email', options: [{ value: 'yes', label: 'Verified' }, { value: 'no', label: 'Not verified' }] },
]

export default function AdminCustomers() {

    const currency = useDefaultCurrency()
    const list = useList('/api/admin/customers', { sort: 'name', dir: 'asc' })

    return (
        <TableCard
            list={list}
            noun="customers"
            filters={filters}
            columns={columns.map((column) => column.label === 'Spent' && currency ? { ...column, label: `Spent (${currency.code})` } : column)}
            empty="No customers yet"
            renderRow={(customer) => (
                <tr key={customer.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                            <Avatar src={customer.image} name={customer.name} size={28} />
                            <div>
                                <p className="font-medium text-slate-800">{customer.name}</p>
                                <p className="text-xs text-slate-400">{customer.email}</p>
                            </div>
                        </div>
                    </td>
                    <td className="px-4 py-3 text-slate-800">{customer.orders}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                        {formatMoney(customer.spent, currency)}
                        {customer.otherCurrencyOrders > 0 && <p className="text-xs font-normal text-slate-400">{customer.otherCurrencyOrders} more in other currencies</p>}
                    </td>
                    <td className="hidden md:table-cell px-4 py-3">{customer.lastOrderAt ? new Date(customer.lastOrderAt).toLocaleDateString() : '—'}</td>
                    <td className="hidden md:table-cell px-4 py-3"><StatusPill value={customer.emailVerified ? 'Verified' : 'Not verified'} tone={customer.emailVerified ? 'active' : 'pending'} /></td>
                </tr>
            )}
        />
    )
}
