export const returnReasons = {
    DAMAGED: 'Arrived damaged',
    WRONG_ITEM: 'Wrong item',
    NOT_AS_DESCRIBED: 'Not as described',
    DOES_NOT_FIT: 'Does not fit',
    CHANGED_MIND: 'Changed my mind',
    OTHER: 'Something else',
}

export const returnText = ({ returnDays }) => returnDays ? `Returns within ${returnDays} ${returnDays === 1 ? 'day' : 'days'} of delivery` : 'No returns'

// What can still be sent back from an order: its items with how many are left to ask for.
// Empty when it is too late, or not delivered yet.
export function returnable(order) {
    if (!order.returnUntil || new Date(order.returnUntil) <= new Date()) return []
    const asked = order.returns.filter(({ status }) => !['DECLINED', 'WITHDRAWN'].includes(status)).flatMap(({ items }) => items)
    return order.orderItems
        .map((item) => ({ ...item, left: item.quantity - asked.reduce((sum, { orderItemId, quantity }) => sum + (orderItemId === item.id ? quantity : 0), 0) }))
        .filter(({ left }) => left > 0)
}
