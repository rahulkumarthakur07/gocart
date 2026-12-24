'use client'
import { useEffect, useRef, useState } from "react"
import { XIcon } from "lucide-react"
import OtpInput from "@/components/auth/OtpInput"
import { dialogLook } from "@/components/AddressModal"
import { api } from "@/lib/api"
import { checkoutError } from "@/lib/checkout"

// Asks for the four digits that were sent to an address. onVerified gets the checkout once the
// API has accepted them, onSent the new one after another code was asked for.
const CheckoutCode = ({ checkout, onVerified, onSent, onClose, look = dialogLook }) => {
    const [code, setCode] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const [note, setNote] = useState('')
    // This code is used up or too old: only a new one helps.
    const [over, setOver] = useState(false)
    const [now, setNow] = useState(() => Date.now())
    const box = useRef(null)
    const latestClose = useRef(onClose)
    latestClose.current = busy ? () => {} : onClose

    useEffect(() => {
        const opener = document.activeElement
        const timer = setInterval(() => setNow(Date.now()), 1000)
        const onKey = (event) => event.key === 'Escape' && latestClose.current()
        document.addEventListener('keydown', onKey)
        return () => {
            clearInterval(timer)
            document.removeEventListener('keydown', onKey)
            opener?.focus?.()
        }
    }, [])
    // The first box again after a wrong or a new code.
    useEffect(() => {
        if (!busy && !code && !over) box.current?.querySelector('input')?.focus()
    }, [busy, code, over])

    const wait = Math.max(0, Math.ceil((checkout.resendAt - now) / 1000))
    const expired = over || checkout.until <= now

    const verify = async (event) => {
        event.preventDefault()
        if (busy || expired) return
        if (code.length < 4) return setError('Enter the 4 digits from the email')
        setBusy(true)
        setError('')
        setNote('')
        try {
            const { expiresAt } = await api('/api/checkout/email/verify', { method: 'POST', body: { verificationId: checkout.id, code } })
            onVerified({ ...checkout, verified: true, until: new Date(expiresAt).getTime() })
        } catch (failed) {
            // The answer to an earlier try got lost, but it was the right code.
            if (failed.data?.reason === 'code_used') return onVerified({ ...checkout, verified: true, until: Date.now() + 60_000 })
            setError(checkoutError(failed))
            if (failed.data?.reason === 'code_expired') setOver(true)
            if (failed.status) setCode('')
            setBusy(false)
        }
    }

    const resend = async () => {
        if (busy || wait) return
        setBusy(true)
        setError('')
        setNote('')
        try {
            onSent(await sendCode(checkout.email))
            setCode('')
            setOver(false)
            setNote('We sent a new code. The older one does not work any more.')
        } catch (failed) {
            setError(checkoutError(failed))
        }
        setBusy(false)
    }

    return (
        <form ref={box} onSubmit={verify} role="dialog" aria-modal="true" aria-label="Confirm your email" className={`fixed inset-0 z-50 backdrop-blur flex justify-center ${look.overlay}`}>
            <div className={`flex w-full flex-col ${look.box}`}>
                <h2 className={look.heading}>Confirm your <span className={look.accent}>Email</span></h2>
                <p>We sent a 4-digit code to <b className="break-words font-medium">{checkout.email}</b>. Enter it to place your order.</p>
                <OtpInput length={4} value={code} onChange={(value) => { setCode(value); setError('') }} disabled={busy || expired} />
                <div aria-live="polite" className="text-sm empty:hidden">
                    {error ? <p className="text-red-500">{error}</p> : expired ? <p className="text-red-500">This code has expired. Ask for a new one.</p> : note && <p className="text-green-600">{note}</p>}
                </div>
                <button disabled={busy || expired} className={`text-white active:scale-95 transition-all disabled:opacity-60 ${look.button}`}>{busy ? 'One moment...' : 'Confirm and place order'}</button>
                <div className="flex flex-wrap justify-between gap-3 text-sm">
                    <button type="button" disabled={busy || wait > 0} onClick={resend} className="text-green-600 disabled:text-slate-400">{wait ? `New code in ${wait} s` : 'Send a new code'}</button>
                    <button type="button" disabled={busy} onClick={onClose} className="text-slate-500 hover:underline">Use another email</button>
                </div>
                <button type="button" aria-label="Close" onClick={() => latestClose.current()} className="absolute top-5 right-5 text-slate-500 hover:text-slate-700"><XIcon size={30} /></button>
            </div>
        </form>
    )
}

// Sends a code and returns the checkout it is for.
export async function sendCode(address) {
    const { verificationId, email, expiresIn, resendIn } = await api('/api/checkout/email', { method: 'POST', body: { email: address } })
    return { id: verificationId, email, verified: false, until: Date.now() + expiresIn * 1000, resendAt: Date.now() + resendIn * 1000 }
}

export default CheckoutCode
