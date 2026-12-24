'use client'
import { useState } from "react"
import { PlusIcon, SquarePenIcon, Trash2Icon } from "lucide-react"
import CouponDrawer from "@/components/admin/CouponDrawer"
import IconButton from "@/components/dashboard/IconButton"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import { api } from "@/lib/api"
import { useList } from "@/lib/list"
import { notify } from "@/lib/notify"

const columns = [
    { label: 'Code', sort: 'code' },
    { label: 'Description', className: 'hidden lg:table-cell' },
    { label: 'Discount', sort: 'discount', desc: true },
    { label: 'For', className: 'hidden md:table-cell' },
    { label: 'Expires', className: 'hidden sm:table-cell', sort: 'expires' },
    { label: 'Status', className: 'hidden sm:table-cell' },
    { label: 'Action' },
]
const filters = [
    { name: 'status', label: 'Any status', options: [{ value: 'active', label: 'Active' }, { value: 'expired', label: 'Expired' }] },
    { name: 'audience', label: 'For anyone', options: [{ value: 'all', label: 'Everyone' }, { value: 'new', label: 'New users' }, { value: 'member', label: 'Members' }] },
]

const audience = ({ forNewUser, forMember }) => forNewUser && forMember ? 'New Plus members' : forNewUser ? 'New users' : forMember ? 'Plus members' : 'Everyone'

export default function AdminCoupons() {

    const list = useList('/api/admin/coupons', { sort: 'created', dir: 'desc' })
    // The coupon in the sidebar, {} for a new one, or null.
    const [open, setOpen] = useState(null)

    const remove = ({ code }) => {
        if (confirm(`Delete ${code}? Shoppers cannot use it any more. Orders that used it keep their discount.`)) notify(api(`/api/admin/coupons/${encodeURIComponent(code)}`, { method: 'DELETE' }), 'Deleting coupon...', 'Coupon deleted')
    }

    return (
        <>
            <p className="mb-4 text-sm text-slate-500">Codes that work in every store, on top of what a store has on offer.</p>
            <TableCard
                list={list}
                noun="coupons"
                columns={columns}
                filters={filters}
                empty="No coupons yet"
                action={<button type="button" onClick={() => setOpen({})} className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"><PlusIcon size={16} /> Add Coupon</button>}
                renderRow={(coupon) => (
                    <tr key={coupon.code} onClick={() => setOpen(coupon)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                            <button type="button" className="break-all text-left font-medium text-slate-800 hover:text-green-700">{coupon.code}</button>
                            <p className="text-xs text-slate-400 lg:hidden">{coupon.description}</p>
                        </td>
                        <td className="hidden max-w-xs px-4 py-3 text-slate-600 lg:table-cell">{coupon.description}</td>
                        <td className="px-4 py-3">
                            <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">{coupon.discount}%</span>
                        </td>
                        <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{audience(coupon)}</td>
                        <td className="hidden whitespace-nowrap px-4 py-3 text-slate-600 sm:table-cell">{new Date(coupon.expiresAt).toLocaleDateString()}</td>
                        <td className="hidden px-4 py-3 sm:table-cell">{new Date(coupon.expiresAt) > new Date() ? <StatusPill value="Active" /> : <StatusPill value="Expired" tone="inactive" />}</td>
                        <td className="px-4 py-3">
                            <div className="flex">
                                <IconButton icon={SquarePenIcon} label={`Edit ${coupon.code}`} onClick={() => setOpen(coupon)} />
                                <IconButton icon={Trash2Icon} label={`Delete ${coupon.code}`} danger onClick={() => remove(coupon)} />
                            </div>
                        </td>
                    </tr>
                )}
            />
            {open && <CouponDrawer coupon={open} onClose={() => setOpen(null)} />}
        </>
    )
}
