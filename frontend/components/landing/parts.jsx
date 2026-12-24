// Pieces the homepage sections share. The small screens are drawings with sample data, so screen
// readers skip them: the text next to each says the same.

export const primary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-6 py-3.5 font-medium text-white transition hover:bg-green-800 active:scale-95'
export const secondary = 'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3.5 font-medium text-slate-800 transition hover:border-slate-400 active:scale-95'

export const Heading = ({ title, children, dark }) => (
    <div className='max-w-2xl'>
        <h2 className={`text-3xl font-semibold tracking-tight text-balance sm:text-4xl ${dark ? 'text-white' : 'text-slate-800'}`}>{title}</h2>
        {children && <p className={`mt-3 text-lg text-pretty ${dark ? 'text-green-100' : 'text-slate-600'}`}>{children}</p>}
    </div>
)

// A small white window, like the ones of the dashboard.
export const Card = ({ className = '', children }) => (
    <div aria-hidden='true' className={`rounded-xl border border-slate-200 bg-white p-3.5 text-left text-sm text-slate-800 select-none ${className}`}>{children}</div>
)

const tones = { green: 'bg-green-100 text-green-800', amber: 'bg-amber-100 text-amber-900', blue: 'bg-sky-100 text-sky-900', red: 'bg-red-100 text-red-800' }
export const Tag = ({ tone = 'green', children }) => <span className={`rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${tones[tone]}`}>{children}</span>
