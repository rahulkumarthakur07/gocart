'use client'
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ExternalLinkIcon, LocateFixedIcon, XIcon } from "lucide-react"
import "leaflet/dist/leaflet.css"

// Nepal, until there is a place to show.
const START = { center: [28.2, 84.1], zoom: 7 }
const CLOSE_UP = 16
const pinHtml = '<svg viewBox="0 0 24 24" width="40" height="40" fill="#00a63e" stroke="#fff" stroke-width="1.5"><path d="M12 22s7.5-6.6 7.5-12.2A7.5 7.5 0 0 0 4.5 9.8C4.5 15.4 12 22 12 22Z"/><circle cx="12" cy="9.8" r="2.8" fill="#fff" stroke="none"/></svg>'

// A map of OpenStreetMap in a window. With onPick a tap puts the pin there, and onPick gets
// { lat, lng }. Without it the map only shows `location`.
// Load this with next/dynamic and ssr: false, so that only people who open a map load it.
const LocationDialog = ({ title, text, location, onPick, onClose }) => {
    const dialog = useRef(null)
    const box = useRef(null)
    const show = useRef(null)
    const [picked, setPicked] = useState(location)
    const [failed, setFailed] = useState('')
    const [finding, setFinding] = useState(false)
    const picking = Boolean(onPick)

    useEffect(() => {
        const opener = document.activeElement
        if (!dialog.current.open) dialog.current.showModal()
        return () => opener?.focus?.()
    }, [])

    useEffect(() => {
        let map
        let gone = false
        import("leaflet").then(({ default: L }) => {
            if (gone) return
            map = L.map(box.current)
            if (location) map.setView(location, CLOSE_UP)
            else map.setView(START.center, START.zoom)
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
            }).addTo(map)

            let pin
            const place = (at) => {
                // East of the date line the map counts on past 180.
                const { lat, lng } = L.latLng(at).wrap()
                if (pin) pin.setLatLng(at)
                else {
                    pin = L.marker(at, { icon: L.divIcon({ html: pinHtml, className: '', iconSize: [40, 40], iconAnchor: [20, 37] }), draggable: picking, keyboard: false, alt: 'The store' }).addTo(map)
                    pin.on('dragend', () => place(pin.getLatLng()))
                }
                setPicked({ lat, lng })
            }
            show.current = (at) => {
                place(at)
                map.setView(at, CLOSE_UP)
            }
            if (location) place(location)
            if (picking) map.on('click', ({ latlng }) => {
                place(latlng)
                // From far away a tap is a guess, so come closer to correct it.
                if (map.getZoom() < 14) map.setView(latlng, map.getZoom() + 4)
            })
        }).catch(() => setFailed('The map could not be loaded. Check your connection and try again.'))
        return () => {
            gone = true
            map?.remove()
        }
        // The map is made once. It does not follow `location` while it is open.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const findMe = () => {
        setFailed('')
        if (!navigator.geolocation) return setFailed('This browser cannot tell where you are. Tap the map instead.')
        setFinding(true)
        navigator.geolocation.getCurrentPosition(({ coords }) => {
            setFinding(false)
            show.current?.({ lat: coords.latitude, lng: coords.longitude })
        }, () => {
            setFinding(false)
            setFailed('We could not get your location. Allow it in your browser, or tap the map.')
        }, { enableHighAccuracy: true, timeout: 10000 })
    }

    return createPortal(
        <dialog ref={dialog} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl bg-white p-5 text-sm text-slate-500 shadow-lg backdrop:bg-slate-900/30">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <h2 className="text-lg font-medium text-slate-800">{title}</h2>
                    {text && <p className="mt-0.5 break-words">{text}</p>}
                </div>
                <button type="button" aria-label="Close" onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100"><XIcon size={18} /></button>
            </div>

            <div ref={box} aria-label="Map" className={`isolate mt-4 h-[min(26rem,55vh)] rounded-xl border border-slate-200 bg-slate-100 ${picking ? '[&.leaflet-grab]:cursor-crosshair' : ''}`} />
            {failed && <p role="alert" className="mt-3 text-red-500">{failed}</p>}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {picking ? <>
                    <button type="button" disabled={finding} onClick={findMe} className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200 disabled:opacity-60"><LocateFixedIcon size={16} /> {finding ? 'Finding you...' : 'Use my location'}</button>
                    <button type="button" disabled={!picked} onClick={() => onPick(picked)} className="rounded-lg bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-40">Save location</button>
                </> : (
                    <a href={`https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}#map=17/${location.lat}/${location.lng}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"><ExternalLinkIcon size={16} /> Open in OpenStreetMap</a>
                )}
            </div>
        </dialog>,
        document.body,
    )
}

export default LocationDialog
