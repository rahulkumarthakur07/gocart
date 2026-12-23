'use client'
import AuthShell from '@/components/auth/AuthShell'
import OtpInput from '@/components/auth/OtpInput'
import { api } from '@/lib/api'
import { redirectAfterAuth, saveSession } from '@/lib/auth-client'
import Link from '@/components/Link'
import { useNavigate } from '@/lib/navigation'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import toast from 'react-hot-toast'
import Required from '@/components/Required'

function VerifyOtpContent() {
    const navigate = useNavigate()
    const searchParams = useSearchParams()
    const email = searchParams.get('email') || ''
    const purpose = searchParams.get('purpose') || 'VERIFY_EMAIL'
    const [otp, setOtp] = useState('')
    const isReset = purpose === 'RESET_PASSWORD'

    const onSubmit = async (e) => {
        e.preventDefault()
        if (otp.length !== 6) {
            toast.error('Enter the 6-digit OTP')
            return
        }
        try {
            const data = await api('/api/auth/verify-otp', {
                method: 'POST',
                body: { email, otp, purpose },
            })
            if (purpose === 'RESET_PASSWORD') {
                sessionStorage.setItem('gocart_reset_token', data.resetToken)
                toast.success('OTP verified')
                navigate(`/reset-password?email=${encodeURIComponent(email)}`)
                return
            }
            saveSession(data)
            toast.success('Email verified')
            redirectAfterAuth(data.user, navigate)
        } catch (error) {
            toast.error(error.message)
            throw error
        }
    }

    const resend = async () => {
        try {
            const data = await api('/api/auth/resend-otp', {
                method: 'POST',
                body: { email, purpose },
            })
            if (data.devOtp) toast.success(`Dev OTP: ${data.devOtp}`)
            toast.success('A new OTP has been sent')
        } catch (error) {
            toast.error(error.message)
        }
    }

    return (
        <AuthShell
            eyebrow="OTP VERIFICATION"
            heading={isReset ? <>Verify reset <span className="text-slate-800 font-medium">Code</span></> : <>Verify your <span className="text-slate-800 font-medium">Email</span></>}
            subtitle={email ? `Enter the 6-digit code sent to ${email}.` : 'Enter the 6-digit code sent to your email.'}
            panelText={isReset ? 'Confirm the code from your email, then choose a new password.' : 'Confirm the code from your email to activate your Yetiwize account.'}
        >
            <form onSubmit={(e) => toast.promise(onSubmit(e), { loading: 'Verifying OTP...' })} className="flex flex-col gap-4">
                <p>One-time password<Required /></p>
                <OtpInput value={otp} onChange={setOtp} />

                <button className="bg-slate-800 text-white px-12 py-2 rounded mt-4 active:scale-95 hover:bg-slate-900 transition w-fit">
                    Verify OTP
                </button>
            </form>

            <div className="mt-8 flex flex-col gap-2 text-sm">
                <button type="button" onClick={() => toast.promise(resend(), { loading: 'Sending OTP...' })} className="text-green-500 w-fit">
                    Resend OTP
                </button>
                <Link href="/login" className="text-slate-500">Back to login</Link>
            </div>
        </AuthShell>
    )
}

export default function VerifyOtpPage() {
    return (
        <Suspense fallback={<div className="min-h-[70vh]" />}>
            <VerifyOtpContent />
        </Suspense>
    )
}
