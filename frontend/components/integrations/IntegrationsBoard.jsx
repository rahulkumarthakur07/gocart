'use client'
import { useEffect, useState } from "react"
import { Mail } from "lucide-react"
import Loading from "@/components/Loading"
import StatusPill from "@/components/dashboard/StatusPill"
import { integrationIcons } from "@/components/integrations/icons"
import IntegrationDrawer from "@/components/integrations/IntegrationDrawer"
import ChatSetup from "@/components/integrations/ChatSetup"
import SmtpSetup from "@/components/integrations/SmtpSetup"
import { api } from "@/lib/api"
import { useNavigate } from "@/lib/navigation"
import { notify } from "@/lib/notify"

// Each store sets these up for its own pages.
const isChat = (item) => ['whatsapp', 'tawk'].includes(item?.key)

const statusOf = (item) => {
    if (!item.allowed) {
        if (item.requestStatus === 'pending') return 'Requested'
        if (item.requestStatus === 'declined') return 'Declined'
        return item.minPlan?.name || 'On request'
    }
    if (item.key === 'smtp' || item.key === 'mcp' || isChat(item)) return item.enabled ? 'On' : 'Off'
    if (item.key === 'cod') return 'On'
    return 'Not available'
}

const toneOf = (status) => {
    if (status === 'On') return 'on'
    if (status === 'Requested') return 'requested'
    if (status === 'Declined') return 'rejected'
    return 'inactive'
}

// The integrations a store can use. Selecting one opens its setup.
const IntegrationsBoard = () => {
    const [data, setData] = useState(null)
    const [failed, setFailed] = useState('')
    const [open, setOpen] = useState(null)
    const navigate = useNavigate()

    const load = () => api('/api/vendor/integrations').then(setData)

    useEffect(() => {
        load().catch((error) => setFailed(error.message))
    }, [])

    if (failed) return <p className="py-20 text-center text-slate-400">{failed}</p>
    if (!data) return <Loading />

    const selected = data.integrations.find((item) => item.key === open)
    const canSetupSmtp = selected?.key === 'smtp' && selected.allowed

    const request = async (key) => {
        const saved = await notify(api(`/api/vendor/integrations/${key}/request`, { method: 'POST' }), 'Sending request...', 'Request sent')
        if (!saved) return
        setData(saved)
    }

    const close = () => {
        setOpen(null)
        load().catch(() => {})
    }

    return (
        <div>
            {data.plan && (
                <p className="mb-5 text-sm text-slate-500">Your {data.plan.name} plan decides which apps you can turn on. If an app is not included, request it and we will review it.</p>
            )}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {data.integrations.map((item) => {
                    const Icon = integrationIcons[item.key] || Mail
                    const status = statusOf(item)
                    return (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => (item.key === 'mcp' && item.allowed ? navigate('/store/integrations/ai') : setOpen(item.key))}
                            className="rounded-xl bg-white border border-slate-100 p-5 text-left text-slate-500 hover:border-green-200 hover:bg-slate-50/70"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <Icon size={18} className="h-10 w-10 rounded-lg bg-green-50 p-2.5 text-green-600" />
                                <StatusPill value={status} tone={toneOf(status)} />
                            </div>
                            <h2 className="mt-4 text-base font-medium text-slate-800">{item.name}</h2>
                            <p className="mt-2 text-sm">{item.description}</p>
                            <p className="mt-3 text-xs text-slate-400">{item.included ? 'Included in your plan' : item.granted ? 'Granted for this store' : item.minPlan ? `Needs ${item.minPlan.name}` : 'Available on request'}</p>
                        </button>
                    )
                })}
            </div>

            {selected && (
                <IntegrationDrawer title={selected.name} onClose={close}>
                    {canSetupSmtp ? (
                        <>
                            <p className="mb-5 text-sm text-slate-500">Save your mail server, send a test, then turn SMTP on.</p>
                            <SmtpSetup
                                loadPath="/api/vendor/integrations/smtp"
                                savePath="/api/vendor/integrations/smtp"
                                testPath="/api/vendor/integrations/smtp/test"
                                defaultFromName="Store"
                                onSaved={() => load().catch(() => {})}
                            />
                        </>
                    ) : isChat(selected) && selected.allowed ? (
                        <ChatSetup item={selected} onSaved={() => load().catch(() => {})} />
                    ) : (
                        <div className="text-sm text-slate-500">
                            <p>{selected.description}</p>
                            {!selected.allowed && (
                                <>
                                    <p className="mt-4">{selected.minPlan ? `This app needs the ${selected.minPlan.name} plan.` : 'No plan includes this app.'} Request it and an admin can grant it for your store.</p>
                                    {selected.requestStatus === 'pending' ? (
                                        <p className="mt-5 font-medium text-amber-600">Request sent. Waiting for review.</p>
                                    ) : (
                                        <button type="button" onClick={() => request(selected.key)} className="mt-5 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">
                                            Request {selected.name}
                                        </button>
                                    )}
                                </>
                            )}
                            {selected.allowed && (
                                <p className="mt-4">{selected.key === 'cod' ? 'Cash on delivery is on for checkout.' : 'Card payments stay off until Stripe checkout is enabled for the marketplace.'}</p>
                            )}
                        </div>
                    )}
                </IntegrationDrawer>
            )}
        </div>
    )
}

export default IntegrationsBoard
