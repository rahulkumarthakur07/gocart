'use client'
import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowLeftIcon, CheckIcon, ImagePlusIcon } from "lucide-react"
import toast from "react-hot-toast"
import { useImageCropper } from "@/components/ImageCropper"
import PhoneInput from "@/components/PhoneInput"
import Required from "@/components/Required"
import LocationField from "@/components/store/LocationField"
import { api } from "@/lib/api"
import { thumbUrl } from "@/lib/images"
import { TRIAL_DAYS } from "@/lib/store-status"

const field = "mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-2 focus:ring-green-100"
const hint = "mt-1.5 text-xs text-slate-400"

// fields: what has to be filled in before the next step, with its name for a message.
const steps = [
    { name: 'Name and link', title: 'What is your store called?', text: 'Shoppers see this name on your products and your store page.', fields: { name: 'store name', username: 'store link' } },
    { name: 'Look', title: 'Show what you are about', text: 'A logo and a few words help shoppers recognize and trust you.', fields: { description: 'description' } },
    { name: 'Contact', title: 'How can shoppers reach you?', text: 'These details are on your store page.', fields: { email: 'email', contact: 'phone number', address: 'address' } },
    { name: 'Review', title: 'Does everything look right?', text: 'You can change all of this later under Storefront, except your store link.', fields: {} },
]
const last = steps.length - 1

// "Café & Co." becomes "cafe-co".
const toLink = (name) => name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-|-$/g, '')

// The application of a new store, one part at a time. `initial` has the details of an earlier,
// rejected one, or the email of the account. What is typed is kept in this tab under
// `draftKey`, so a reload or "back" does not lose it. onSubmit(details) sends it, with a new
// logo as `image`, and rejects if that fails.
const StoreWizard = ({ initial, rejected, draftKey, onSubmit }) => {
    const [draft] = useState(() => {
        try {
            return JSON.parse(sessionStorage.getItem(draftKey)) || {}
        } catch {
            return {}
        }
    })
    const [info, setInfo] = useState({ ...initial, ...draft.info })
    const [step, setStep] = useState(draft.step || 0)
    const [image, setImage] = useState(null)
    // Until someone types a link of their own, it follows the name.
    const [ownLink, setOwnLink] = useState(draft.ownLink ?? Boolean(initial.username))
    // Changing one part from the review leads back to the review.
    const [reviewing, setReviewing] = useState(false)
    const [taken, setTaken] = useState('')
    const [busy, setBusy] = useState(false)
    const [cropper, crop] = useImageCropper()
    const heading = useRef(null)
    const shownStep = useRef(step)

    const picture = useMemo(() => image && URL.createObjectURL(image), [image])
    useEffect(() => () => { if (picture) URL.revokeObjectURL(picture) }, [picture])
    const logo = picture || thumbUrl(info.logo)

    useEffect(() => {
        sessionStorage.setItem(draftKey, JSON.stringify({ info, step, ownLink }))
    }, [draftKey, info, step, ownLink])

    useEffect(() => {
        if (shownStep.current === step) return
        shownStep.current = step
        heading.current.focus({ preventScroll: true })
        window.scrollTo({ top: 0 })
    }, [step])

    const set = (change) => setInfo((current) => ({ ...current, ...change }))
    const onChange = (e) => set({ [e.target.name]: e.target.value })
    const onName = (e) => set({ name: e.target.value, ...(ownLink ? {} : { username: toLink(e.target.value) }) })
    const onLink = (e) => {
        setOwnLink(Boolean(e.target.value))
        set({ username: e.target.value.toLowerCase().replace(/[\s_]+/g, '-') })
    }
    const pickLogo = async (e) => {
        const [file] = e.target.files
        e.target.value = ''
        const cropped = await crop(file, { title: 'Crop logo' })
        if (cropped) setImage(cropped)
    }
    const removeLogo = () => {
        setImage(null)
        set({ logo: '' })
    }

    const { title, text, fields } = steps[step]

    const next = async (e) => {
        e.preventDefault()
        if (busy) return
        const missing = Object.keys(fields).find((name) => !info[name].trim())
        if (missing) return toast.error(`Enter your ${fields[missing]}`)
        setBusy(true)
        try {
            if (step === last) {
                await onSubmit({ ...info, image })
                sessionStorage.removeItem(draftKey)
                return
            }
            if (step === 0 && !(await api(`/api/stores/username/${encodeURIComponent(info.username)}`)).available) return setTaken(info.username)
            setStep(reviewing ? last : step + 1)
            setReviewing(false)
        } catch (error) {
            toast.error(error.message)
            // Someone else took it in the meantime.
            if (step === last && /store link/i.test(error.message)) edit(0)
        } finally {
            setBusy(false)
        }
    }
    const edit = (index) => {
        setReviewing(true)
        setStep(index)
    }
    const back = () => {
        setReviewing(false)
        setStep(step - 1)
    }

    const storeLink = `${window.location.host}/b/`
    const logoBox = (size) => (
        <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white ${size}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {logo ? <img src={logo} alt="Your logo" className="size-full object-contain" /> : info.name.trim() ? <span className="text-2xl font-semibold text-green-600">{info.name.trim()[0].toUpperCase()}</span> : <ImagePlusIcon className="text-slate-300" />}
        </span>
    )

    return (
        <div className="mx-6 my-10 min-h-[70vh]">
            <div className="mx-auto flex max-w-7xl gap-8 max-lg:flex-col">
                <aside className="flex flex-col rounded-3xl bg-green-200 p-6 sm:p-10 lg:w-96 lg:shrink-0">
                    <h1 className="text-2xl font-medium text-slate-800 sm:text-3xl">{rejected ? 'Apply again' : 'Open your store'}</h1>
                    <p className="mt-2 text-sm text-slate-700">
                        {rejected
                            ? 'Your last application was rejected. Correct the details and send it again. Your store opens once an admin approves it.'
                            : `Start selling right away. You can use your store for ${TRIAL_DAYS} days without approval. After that it goes offline until an admin approves it.`}
                    </p>

                    <p className="mt-5 text-sm font-medium text-slate-800 lg:hidden">Step {step + 1} of {steps.length}: {steps[step].name}</p>
                    <div className="mt-2 flex gap-1.5 lg:hidden" aria-hidden>
                        {steps.map(({ name }, index) => <span key={name} className={`h-1.5 flex-1 rounded-full ${index <= step ? 'bg-green-600' : 'bg-white/70'}`} />)}
                    </div>

                    <ol className="mt-10 max-lg:hidden">
                        {steps.map(({ name }, index) => {
                            const done = index < step
                            return (
                                <li key={name} aria-current={index === step ? 'step' : undefined} className="relative flex items-center gap-4 pb-8 last:pb-0">
                                    {index < last && <span className={`absolute bottom-0 left-[17px] top-9 w-0.5 ${done ? 'bg-green-600' : 'bg-white/80'}`} />}
                                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-medium ${done || index === step ? 'bg-green-600 text-white' : 'bg-white text-slate-500'} ${index === step ? 'ring-4 ring-white/70' : ''}`}>{done ? <CheckIcon size={16} /> : index + 1}</span>
                                    {done
                                        ? <button type="button" disabled={busy} onClick={() => { setReviewing(false); setStep(index) }} className="text-slate-700 hover:underline">{name}</button>
                                        : <span className={index === step ? 'font-medium text-slate-800' : 'text-slate-600'}>{name}</span>}
                                </li>
                            )
                        })}
                    </ol>

                    <div className="mt-auto pt-10 max-lg:hidden">
                        <div className="flex items-center gap-4 rounded-2xl bg-white/60 p-4">
                            {logoBox('size-14')}
                            <div className="min-w-0">
                                <p className="truncate font-medium text-slate-800">{info.name.trim() || 'Your store'}</p>
                                <p className="truncate text-xs text-slate-600">/b/{info.username || 'your-store'}</p>
                            </div>
                        </div>
                    </div>
                </aside>

                <form onSubmit={next} className="flex w-full max-w-xl flex-col text-sm text-slate-600 lg:mx-auto lg:min-h-130 lg:py-10">
                    <p className="text-xs font-semibold text-green-600 max-lg:hidden">STEP {step + 1} OF {steps.length}</p>
                    <h2 ref={heading} tabIndex={-1} className="mt-2 text-2xl font-medium text-slate-800 outline-none sm:text-3xl">{title}</h2>
                    <p className="mt-2 text-base text-slate-500">{text}</p>

                    <div className="mt-8 space-y-6">
                        {step === 0 && <>
                            <label className="block">Store name<Required /><input name="name" value={info.name} onChange={onName} maxLength={80} placeholder="Such as Happy Shop" className={field} required /></label>
                            <div>
                                <label htmlFor="store-link">Store link<Required /></label>
                                <div className={`mt-2 flex overflow-hidden rounded-lg border transition focus-within:ring-2 ${taken && taken === info.username ? 'border-red-400 focus-within:ring-red-100' : 'border-slate-200 focus-within:border-green-500 focus-within:ring-green-100'}`}>
                                    <span className="flex max-w-[50%] items-center truncate border-r border-slate-200 bg-slate-50 px-3 text-slate-400">{storeLink}</span>
                                    <input id="store-link" name="username" value={info.username} onChange={onLink} maxLength={40} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Lowercase letters, numbers and single hyphens" aria-describedby="store-link-hint" aria-invalid={Boolean(taken) && taken === info.username} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="happy-shop" className="min-w-0 flex-1 px-3 py-3 text-slate-800 outline-none placeholder:text-slate-400" required />
                                </div>
                                <p id="store-link-hint" role="status" className={taken && taken === info.username ? 'mt-1.5 text-xs text-red-500' : hint}>
                                    {taken && taken === info.username ? 'This link is taken. Try another one.' : 'Lowercase letters, numbers and hyphens. You cannot change it later.'}
                                </p>
                            </div>
                        </>}

                        {step === 1 && <>
                            <div>
                                <p>Logo (optional)</p>
                                <div className="mt-2 flex items-center gap-5 rounded-2xl bg-slate-50 p-5">
                                    {logoBox('size-20 border border-slate-200')}
                                    <div>
                                        <div className="flex flex-wrap items-center gap-3">
                                            <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-slate-700 transition hover:border-slate-300 focus-within:ring-2 focus-within:ring-green-400">
                                                {logo ? 'Change logo' : 'Choose logo'}
                                                <input type="file" aria-label="Logo" accept="image/png,image/jpeg,image/webp" onChange={pickLogo} className="sr-only" />
                                            </label>
                                            {logo && <button type="button" onClick={removeLogo} className="text-red-500 hover:text-red-800">Remove</button>}
                                        </div>
                                        <p className={hint}>PNG, JPG or WebP. You can crop it.</p>
                                    </div>
                                </div>
                            </div>
                            <label className="block">Description<Required /><textarea name="description" value={info.description} onChange={onChange} rows={5} maxLength={2000} placeholder="What do you sell, and what makes your store special?" className={`${field} resize-none`} required /></label>
                        </>}

                        {step === 2 && <>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <label className="block">Email<Required /><input type="email" name="email" value={info.email} onChange={onChange} maxLength={200} pattern="[^\s@]+@[^\s@]+\.[^\s@]+" title="An address like name@example.com" placeholder="store@example.com" className={field} required /></label>
                                <div><label htmlFor="store-phone">Phone number<Required /></label><PhoneInput id="store-phone" name="contact" value={info.contact} onChange={(contact) => set({ contact })} className="mt-2 h-11.5 rounded-lg border border-slate-200 transition focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-100" required /></div>
                            </div>
                            <label className="block">Address<Required /><textarea name="address" value={info.address} onChange={onChange} rows={3} maxLength={300} placeholder="Street, city and country" className={`${field} resize-none`} required /></label>
                            <LocationField value={info.location} onChange={(location) => set({ location })} />
                        </>}

                        {step === last && (
                            <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-200 px-5">
                                {[
                                    ['Store name', info.name, 0],
                                    ['Store link', storeLink + info.username, 0],
                                    ['Logo', logo ? logoBox('size-12 border border-slate-200') : 'None', 1],
                                    ['Description', info.description, 1],
                                    ['Email', info.email, 2],
                                    ['Phone number', info.contact, 2],
                                    ['Address', info.address, 2],
                                    ['Location', info.location ? 'Selected on the map' : 'None', 2],
                                ].map(([label, value, index]) => (
                                    <div key={label} className="flex items-start gap-4 py-3.5">
                                        <dt className="w-24 shrink-0 text-slate-400">{label}</dt>
                                        <dd className="min-w-0 flex-1 whitespace-pre-line break-words text-slate-800">{value}</dd>
                                        <button type="button" disabled={busy} onClick={() => edit(index)} aria-label={`Change ${label.toLowerCase()}`} className="font-medium text-green-700 hover:underline">Edit</button>
                                    </div>
                                ))}
                            </dl>
                        )}
                    </div>

                    <div className="mt-10 flex items-center justify-between gap-4 lg:mt-auto lg:pt-10">
                        {step > 0 && !reviewing ? <button type="button" disabled={busy} onClick={back} className="flex items-center gap-2 rounded-lg px-3 py-3 text-slate-600 hover:bg-slate-50"><ArrowLeftIcon size={16} /> Back</button> : <span />}
                        <button disabled={busy} className="rounded-lg bg-green-700 px-8 py-3 font-medium text-white transition hover:bg-green-800 active:scale-95 disabled:opacity-60">
                            {step === last ? (busy ? 'Sending...' : rejected ? 'Send application' : 'Open my store') : reviewing ? 'Save and review' : 'Continue'}
                        </button>
                    </div>
                </form>
                {cropper}
            </div>
        </div>
    )
}

export default StoreWizard
