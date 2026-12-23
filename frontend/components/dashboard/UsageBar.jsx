// How much of a plan's limit is used. A cap of null is unlimited.
const UsageBar = ({ label, used, cap }) => (
    <div>
        <div className="flex justify-between text-sm">
            <p>{label}</p>
            <p className="font-medium text-slate-800">{used.toLocaleString()} / {cap?.toLocaleString() ?? 'Unlimited'}</p>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full ${cap != null && used >= cap ? 'bg-amber-500' : 'bg-green-600'}`} style={{ width: cap == null ? '0%' : `${cap ? Math.min(100, used / cap * 100) : 0}%` }} />
        </div>
    </div>
)

export default UsageBar
