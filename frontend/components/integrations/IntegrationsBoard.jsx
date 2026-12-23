'use client'
import { useEffect, useState } from "react"
import { Banknote, CreditCard, Mail, MessageCircle, MessagesSquare } from "lucide-react"
import Loading from "@/components/Loading"
import StatusPill from "@/components/dashboard/StatusPill"
import TableCard from "@/components/dashboard/TableCard"
import IntegrationDrawer from "@/components/integrations/IntegrationDrawer"
import ChatSetup from "@/components/integrations/ChatSetup"
import SmtpSetup from "@/components/integrations/SmtpSetup"
import { api } from "@/lib/api"
import { notify } from "@/lib/notify"

const icons = { smtp: Mail, whatsapp: MessageCircle, tawk: MessagesSquare, stripe: CreditCard, cod: Banknote }
// Each store sets these up for its own pages.
const isChat = (item) => ['whatsapp', 'tawk'].includes(item?.key)

const statusOf = (item, marketplace) => {
    if (marketplace) {
        if (item.key === 'smtp') return item.enabled ? 'On' : 'Off'
        if (item.key === 'cod') return 'On'
        return isChat(item) ? 'For stores' : 'Not available'
    }
    if (!item.allowed) {
        if (item.requestStatus === 'pending') return 'Requested'
        if (item.requestStatus === 'declined') return 'Declined'
        return item.minPlan.name
    }
    if (item.key === 'smtp' || isChat(item)) return item.enabled ? 'On' : 'Off'
    if (item.key === 'cod') return 'On'
    return 'Not available'
}

const toneOf = (status) => {
    if (status === 'On') return 'on'
    if (status === 'Requested') return 'requested'
    if (status === 'Declined') return 'rejected'
    return 'inactive'
}

const requestColumns = [
    { label: 'Store', sort: (row) => row.store.name },
    { label: 'Integration', sort: (row) => row.name },
    { label: 'Plan', className: 'hidden md:table-cell', sort: (row) => row.plan?.name },
    { label: 'Action' },
]

// App grid for store and admin integrations. Selecting SMTP opens the setup drawer.
const IntegrationsBoard = ({ marketplace = false }) => {
    const [data, setData] = useState(null)
    const [failed, setFailed] = useState('')
    const [open, setOpen] = useState(null)

    const load = () => api(marketplace ? '/api/admin/integrations' : '/api/vendor/integrations').then(setData)

    useEffect(() => {
        load().catch((error) => setFailed(error.message))
    }, [marketplace])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!data) return <Loading />

    const selected = data.integrations.find((item) => item.key === open)
    const canSetupSmtp = selected?.key === 'smtp' && (marketplace || selected.allowed)

    const request = async (key) => {
        const saved = await notify(api(`/api/vendor/integrations/${key}/request`, { method: 'POST' }), 'Sending request...', 'Request sent')
        if (!saved) return
        setData(saved)
    }

    const review = async (row, action) => {
        const saved = await notify(api(`/api/admin/integrations/${row.id}`, { method: 'PATCH', body: { action } }), 'Updating request...', action === 'approve' ? 'Integration approved' : 'Request declined')
        if (!saved) return
        setData((current) => ({ ...current, requests: current.requests.filter((item) => item.id !== row.id) }))
    }

    const close = () => {
        setOpen(null)
        load().catch(() => {})
    }

    return (
        <div>
            {!marketplace && data.plan && (
                <p className="mb-5 text-sm text-slate-500">Your {data.plan.name} plan decides which apps you can turn on. If an app is not included, request it and we will review it.</p>
            )}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {data.integrations.map((item) => {
                    const Icon = icons[item.key] || Mail
                    const status = statusOf(item, marketplace)
                    return (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => setOpen(item.key)}
                            className="rounded-xl border border-slate-100 p-5 text-left text-slate-500 hover:border-green-200 hover:bg-slate-50/70"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <Icon size={18} className="h-10 w-10 rounded-lg bg-green-50 p-2.5 text-green-600" />
                                <StatusPill value={status} tone={toneOf(status)} />
                            </div>
                            <h2 className="mt-4 text-base font-medium text-slate-800">{item.name}</h2>
                            <p className="mt-2 text-sm">{marketplace && item.key === 'smtp' ? 'OTP, invites, and account mail use this marketplace mail server.' : item.description}</p>
                            {!marketplace && <p className="mt-3 text-xs text-slate-400">{item.included ? `Included in ${item.minPlan.name}` : item.granted ? 'Granted for this store' : `Needs ${item.minPlan.name}`}</p>}
                        </button>
                    )
                })}
            </div>

            {marketplace && (
                <div className="mt-8">
                    <h2 className="mb-3 text-base font-medium text-slate-800">Integration requests</h2>
                    <TableCard
                        items={data.requests || []}
                        noun="requests"
                        columns={requestColumns}
                        filters={[{ label: 'Any integration', options: [...new Set((data.requests || []).map((row) => row.name))].map((name) => ({ label: name, test: (row) => row.name === name })) }]}
                        searchText={(row) => `${row.store.name} ${row.name} ${row.plan?.name || ''}`}
                        empty="No integration requests"
                        renderRow={(row) => (
                            <tr key={row.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                                <td className="px-4 py-3 font-medium text-slate-800">{row.store.name}</td>
                                <td className="px-4 py-3">{row.name}</td>
                                <td className="hidden px-4 py-3 md:table-cell">{row.plan?.name || '—'}</td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-wrap gap-2">
                                        <button onClick={() => review(row, 'approve')} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">Approve</button>
                                        <button onClick={() => review(row, 'decline')} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200">Decline</button>
                                    </div>
                                </td>
                            </tr>
                        )}
                    />
                </div>
            )}

            {selected && (
                <IntegrationDrawer title={selected.name} onClose={close}>
                    {canSetupSmtp ? (
                        <>
                            <p className="mb-5 text-sm text-slate-500">{marketplace ? 'Save the marketplace mail server, then turn SMTP on.' : 'Save your mail server, send a test, then turn SMTP on.'}</p>
                            <SmtpSetup
                                loadPath={marketplace ? '/api/admin/smtp' : '/api/vendor/integrations/smtp'}
                                savePath={marketplace ? '/api/admin/smtp' : '/api/vendor/integrations/smtp'}
                                testPath={marketplace ? '/api/admin/smtp/test' : '/api/vendor/integrations/smtp/test'}
                                defaultFromName={marketplace ? 'Yetiwize' : 'Store'}
                                onSaved={() => load().catch(() => {})}
                            />
                        </>
                    ) : isChat(selected) && !marketplace && selected.allowed ? (
                        <ChatSetup item={selected} onSaved={() => load().catch(() => {})} />
                    ) : (
                        <div className="text-sm text-slate-500">
                            <p>{marketplace && selected.key === 'smtp' ? 'OTP, invites, and account mail use this marketplace mail server.' : selected.description}</p>
                            {!marketplace && !selected.allowed && (
                                <>
                                    <p className="mt-4">This app needs the {selected.minPlan.name} plan. Request it and an admin can grant it for your store.</p>
                                    {selected.requestStatus === 'pending' ? (
                                        <p className="mt-5 font-medium text-amber-600">Request sent. Waiting for review.</p>
                                    ) : (
                                        <button type="button" onClick={() => request(selected.key)} className="mt-5 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
                                            Request {selected.name}
                                        </button>
                                    )}
                                </>
                            )}
                            {(marketplace || selected.allowed) && selected.key !== 'smtp' && (
                                <p className="mt-4">{isChat(selected) ? `Stores turn this on themselves, from the ${selected.minPlan.name} plan up. A store on a smaller plan can request it.` : selected.key === 'cod' ? 'Cash on delivery is on for checkout.' : 'Card payments stay off until Stripe checkout is enabled for the marketplace.'}</p>
                            )}
                        </div>
                    )}
                </IntegrationDrawer>
            )}
        </div>
    )
}

export default IntegrationsBoard
