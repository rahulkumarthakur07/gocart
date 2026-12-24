const tones = {
    approved: 'bg-emerald-50 text-emerald-600',
    active: 'bg-emerald-50 text-emerald-600',
    delivered: 'bg-emerald-50 text-emerald-600',
    in_stock: 'bg-emerald-50 text-emerald-600',
    yes: 'bg-emerald-50 text-emerald-600',
    refunded: 'bg-emerald-50 text-emerald-600',
    paid: 'bg-emerald-50 text-emerald-600',
    pending: 'bg-amber-50 text-amber-600',
    requested: 'bg-amber-50 text-amber-600',
    processing: 'bg-sky-50 text-sky-600',
    low_stock: 'bg-amber-50 text-amber-600',
    not_paid: 'bg-amber-50 text-amber-600',
    past_due: 'bg-amber-50 text-amber-600',
    prospect: 'bg-amber-50 text-amber-600',
    trialing: 'bg-sky-50 text-sky-600',
    scheduled: 'bg-sky-50 text-sky-600',
    shipped: 'bg-sky-50 text-sky-600',
    order_placed: 'bg-amber-50 text-amber-600',
    placed: 'bg-amber-50 text-amber-600',
    rejected: 'bg-slate-100 text-slate-500',
    inactive: 'bg-slate-100 text-slate-500',
    off: 'bg-slate-100 text-slate-500',
    no: 'bg-slate-100 text-slate-500',
    on: 'bg-emerald-50 text-emerald-600',
    cancelled: 'bg-slate-100 text-slate-500',
    declined: 'bg-slate-100 text-slate-500',
    out_of_stock: 'bg-red-50 text-red-500',
}

const names = {
    order_placed: 'Placed',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
}

const StatusPill = ({ value, tone }) => {
    const key = String(tone || value || '').toLowerCase().replaceAll(' ', '_')
    const raw = String(value || '').replaceAll('_', ' ').trim().toLowerCase()
    const label = names[String(value || '').toLowerCase().replaceAll(' ', '_')] || (raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : '')

    return (
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[7px] px-2 py-1.5 text-[13px] font-medium leading-none ${tones[key] || 'bg-slate-100 text-slate-500'}`}>
            <span className="size-1.5 shrink-0 rounded-full bg-current" />
            {label}
        </span>
    )
}

export default StatusPill
