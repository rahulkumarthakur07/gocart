const tones = {
    approved: 'bg-emerald-50 text-emerald-600',
    active: 'bg-emerald-50 text-emerald-600',
    delivered: 'bg-emerald-50 text-emerald-600',
    in_stock: 'bg-emerald-50 text-emerald-600',
    yes: 'bg-emerald-50 text-emerald-600',
    refunded: 'bg-emerald-50 text-emerald-600',
    pending: 'bg-amber-50 text-amber-600',
    requested: 'bg-amber-50 text-amber-600',
    processing: 'bg-amber-50 text-amber-600',
    low_stock: 'bg-amber-50 text-amber-600',
    past_due: 'bg-amber-50 text-amber-600',
    prospect: 'bg-amber-50 text-amber-600',
    trialing: 'bg-sky-50 text-sky-600',
    scheduled: 'bg-sky-50 text-sky-600',
    shipped: 'bg-sky-50 text-sky-600',
    order_placed: 'bg-slate-200 text-slate-800',
    rejected: 'bg-slate-100 text-slate-500',
    inactive: 'bg-slate-100 text-slate-500',
    off: 'bg-slate-100 text-slate-500',
    no: 'bg-slate-100 text-slate-500',
    on: 'bg-emerald-50 text-emerald-600',
}

const StatusPill = ({ value, tone }) => {
    const key = String(tone || value || '').toLowerCase().replaceAll(' ', '_')
    const label = String(value || '').replaceAll('_', ' ')

    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${tones[key] || 'bg-slate-100 text-slate-500'}`}>
            {label}
        </span>
    )
}

export default StatusPill
