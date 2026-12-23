// A new store is open for a few days, until `trialEndsAt`, before an admin has to approve it.
// The API decides this too (isLiveStore in backend/src/lib/catalog.js).
export const TRIAL_DAYS = 3

export const onTrial = (store) => store?.status === 'pending' && new Date(store.trialEndsAt || 0) > new Date()
export const isOpen = (store) => Boolean(store && (store.status === 'approved' ? store.isActive : onTrial(store)))

// "2 days", "5 hours", or "less than an hour".
export function trialLeft(store) {
    const hours = Math.floor((new Date(store.trialEndsAt) - Date.now()) / 3600000)
    if (hours < 1) return 'less than an hour'
    const [count, unit] = hours < 24 ? [hours, 'hour'] : [Math.round(hours / 24), 'day']
    return `${count} ${unit}${count === 1 ? '' : 's'}`
}

export const trialEnd = (store) => new Date(store.trialEndsAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
