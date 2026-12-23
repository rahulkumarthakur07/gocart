import { useSyncExternalStore } from "react"

// The tour of the seller's dashboard. components/store/StoreTour.jsx has the steps and draws it;
// this only knows whether it runs, so that driver.js loads when someone takes it.
// Where it is stays in this tab, because opening a page can load the site again.
const KEY = 'gocart_tour'
export const savedTour = () => JSON.parse(sessionStorage.getItem(KEY) || 'null')
export const saveTour = (state) => sessionStorage.setItem(KEY, JSON.stringify(state))

let from = typeof window === 'undefined' ? null : savedTour()?.step ?? null
const listeners = new Set()
const change = (next) => {
    from = next
    if (next) saveTour({ step: next })
    else sessionStorage.removeItem(KEY)
    listeners.forEach((listener) => listener())
}
// "Back" can bring a page back as it was left, with the tour as it was then.
if (typeof window !== 'undefined') window.addEventListener('pageshow', ({ persisted }) => {
    if (!persisted) return
    from = null
    listeners.forEach((listener) => listener())
    setTimeout(() => {
        from = savedTour()?.step ?? null
        listeners.forEach((listener) => listener())
    })
})
const subscribe = (listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

// `step` is the id of a step in StoreTour. The tour starts on /store.
export const startTour = (step = 'welcome') => change(step)
export const endTour = () => change(null)
export const tourRuns = () => Boolean(from)

// The id of the step it started from, or null while there is no tour.
export const useTour = () => useSyncExternalStore(subscribe, () => from, () => null)

// Taken or closed in this browser, so it does not start by itself again.
const key = (storeId) => `gocart_tour_${storeId}`
export const tourSeen = (storeId) => Boolean(localStorage.getItem(key(storeId)))
export const markTourSeen = (storeId) => localStorage.setItem(key(storeId), '1')

// Tells the tour that a 'category' or 'product' was added.
export const CREATED = 'gocart-created'
export const announceCreated = (kind, { name }) => window.dispatchEvent(new CustomEvent(CREATED, { detail: { kind, name } }))
