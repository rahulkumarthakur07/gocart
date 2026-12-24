'use client'
import { useEffect } from "react"

const TAWK = /^[a-z0-9]+$/i

// tawk.to puts its widget on the page itself, so it stays when the shopper goes on to the
// marketplace: it is hidden there, and shown again in this store.
function useTawk(settings) {
    const { propertyId, widgetId } = settings || {}
    useEffect(() => {
        if (!TAWK.test(propertyId || '') || !TAWK.test(widgetId || '')) return
        const id = `${propertyId}/${widgetId}`
        const tawk = window.Tawk_API = window.Tawk_API || {}
        const loaded = window.gocartTawk
        window.gocartTawkShown = true
        // Until it has loaded, onLoad does this.
        const sync = () => window.gocartTawkShown ? tawk.showWidget?.() : tawk.hideWidget?.()

        if (!loaded) {
            window.gocartTawk = id
            tawk.onLoad = () => {
                sync()
                // Another store was opened while it loaded.
                if (window.gocartTawk !== id) {
                    const [property, widget] = window.gocartTawk.split('/')
                    tawk.switchWidget?.({ propertyId: property, widgetId: widget }, sync)
                }
            }
            const script = Object.assign(document.createElement('script'), { async: true, src: `https://embed.tawk.to/${id}`, crossOrigin: '*' })
            document.head.append(script)
        } else {
            window.gocartTawk = id
            if (loaded !== id) tawk.switchWidget?.({ propertyId, widgetId }, sync)
            else sync()
        }
        return () => {
            window.gocartTawkShown = false
            tawk.hideWidget?.()
        }
    }, [propertyId, widgetId])
}

// The chat buttons of a store on its own pages. product is the one on the page, if any.
const StoreChat = ({ chat, product }) => {
    useTawk(chat?.tawk)
    if (!chat?.whatsapp) return null

    const { number, message } = chat.whatsapp
    const phone = number.replace(/\D/g, '')
    const href = (more) => `https://wa.me/${phone}?text=${encodeURIComponent([message, more].filter(Boolean).join('\n'))}`
    // The link of the product is only known in the browser.
    const addProduct = (e) => {
        if (product) e.currentTarget.href = href(`${product.name}\n${window.location.href}`)
    }

    return (
        <a
            href={href(product?.name)}
            onClick={addProduct}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            title="Chat on WhatsApp"
            // tawk.to is on the right.
            className={`fixed bottom-5 max-[760px]:[body:has(.shop_.tabs)_&]:bottom-24 z-40 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 active:scale-95 ${chat.tawk ? 'left-5' : 'right-5'}`}
        >
            <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
        </a>
    )
}

export default StoreChat
