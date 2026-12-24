// The filters that several dashboard tables share. The API knows the names and the values.
const words = (value) => value.charAt(0) + value.slice(1).replaceAll('_', ' ').toLowerCase()

export const statusFilter = {
    name: 'status', label: 'Any status',
    options: [['ORDER_PLACED', 'Placed'], ['PROCESSING', 'Processing'], ['SHIPPED', 'Shipped'], ['DELIVERED', 'Delivered'], ['CANCELLED', 'Cancelled']].map(([value, label]) => ({ value, label })),
}
export const paymentFilter = { name: 'payment', label: 'Any payment', options: [{ value: 'COD', label: 'Cash on delivery' }, { value: 'STRIPE', label: 'Stripe' }] }
export const stockFilter = { name: 'stock', label: 'Any stock', options: [{ value: 'in', label: 'In stock' }, { value: 'low', label: 'Low stock' }, { value: 'out', label: 'Out of stock' }] }
export const ratingFilter = { name: 'rating', label: 'Any rating', options: [5, 4, 3, 2, 1].map((stars) => ({ value: String(stars), label: stars === 1 ? '1 star' : `${stars} stars` })) }
export const offerFilters = [
    { name: 'status', label: 'Any status', options: [{ value: 'active', label: 'Active' }, { value: 'scheduled', label: 'Scheduled' }, { value: 'paused', label: 'Paused' }, { value: 'used', label: 'Used up' }, { value: 'ended', label: 'Ended' }] },
    { name: 'type', label: 'Any type', options: [{ value: 'PERCENT', label: 'Percent off' }, { value: 'FIXED', label: 'Amount off' }] },
]
export const dateFilter = { label: 'Date', dates: true }
export const categoryFilter = (categories = []) => ({ name: 'category', label: 'Any category', options: categories.map((name) => ({ label: name })) })
