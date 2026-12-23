export function offerStatus(offer) {
    if (offer.isLive) return 'Active'
    if (new Date(offer.endsAt) <= new Date()) return 'Ended'
    if (!offer.isActive) return 'Paused'
    if (new Date(offer.startsAt) > new Date()) return 'Scheduled'
    return 'Used up'
}
