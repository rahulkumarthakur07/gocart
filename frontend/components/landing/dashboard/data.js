// The sample store of the homepage preview. Nothing here comes from a real store.
// The figures agree with each other: the days add up to the totals, and the links to the sales.

export const drawings = {
    tote: 'M14 20h20l3 20H11zM18 20c0-11 12-11 12 0',
    duffel: 'M9 21q0-3 3-3h24q3 0 3 3v13q0 3-3 3H12q-3 0-3-3zM17 18c0-9 14-9 14 0M16 18v19M32 18v19',
    backpack: 'M14 20c0-12 20-12 20 0v18q0 2-2 2H16q-2 0-2-2zM18 27h12v8H18zM21 11c0-4 6-4 6 0',
    clutch: 'M8 17h32v17q0 2-2 2H10q-2 0-2-2zM8 17l16 11 16-11',
    handbag: 'M12 23h24v14q0 2-2 2H14q-2 0-2-2zM12 23C12 4 36 4 36 23M12 23v5h24v-5',
    headphones: 'M11 29C9 8 39 8 37 29M8 27h6v12H10q-2 0-2-2zM40 27h-6v12h4q2 0 2-2z',
}

export const sampleProducts = [
    { id: 6, name: 'Gold Evening Clutch Bag', sku: 'BAG-CLUT-016', price: 22.99, mrp: 29.99, stock: 0, drawing: 'clutch', color: '#c9a24a' },
    { id: 11, name: 'Classic Pink Everyday Handbag', sku: 'BAG-HAND-002', price: 42.99, mrp: 54.99, stock: 0, drawing: 'handbag', color: '#e29aa6' },
    { id: 21, name: 'White Studio Headphones', sku: 'HEA-STU-024', price: 99, mrp: 129, stock: 0, drawing: 'headphones', color: '#9aa3a8' },
    { id: 15, name: 'Brown Classic Shopper Bag', sku: 'BAG-SHOP-008', price: 35.99, mrp: 44.99, stock: 2, drawing: 'tote', color: '#7c5236' },
    { id: 5, name: 'Cognac Leather Style Backpack', sku: 'BAG-BACK-015', price: 74.99, mrp: 89.99, stock: 3, drawing: 'backpack', color: '#a2552f' },
    { id: 2, name: 'Pine Green Travel Weekender', sku: 'BAG-WKND-012', price: 64.99, mrp: 79.99, stock: 4, drawing: 'duffel', color: '#2f5a45' },
    { id: 9, name: 'Black Laptop Backpack', sku: 'BAG-BACK-019', price: 54.99, mrp: 69.99, stock: 5, drawing: 'backpack', color: '#34393f' },
    { id: 14, name: 'Minimal Green Carryall Bag', sku: 'BAG-CARRY-006', price: 38.99, mrp: 49.99, stock: 16, drawing: 'tote', color: '#3f7354' },
    { id: 1, name: 'Blue Canvas Travel Holdall', sku: 'BAG-HOLD-011', price: 49.99, mrp: 64.99, stock: 18, drawing: 'duffel', color: '#5b8696' },
    { id: 8, name: 'Grey Gym Duffel Bag', sku: 'BAG-DUFF-018', price: 29.99, mrp: 39.99, stock: 21, drawing: 'duffel', color: '#81878b' },
    { id: 16, name: 'Textured Brown Handbag', sku: 'BAG-HAND-010', price: 44.99, mrp: 58.99, stock: 24, drawing: 'handbag', color: '#8f5f41' },
    { id: 4, name: 'Black Everyday Gym Duffel', sku: 'BAG-DUFF-014', price: 24.99, mrp: 32.99, stock: 27, drawing: 'duffel', color: '#33383b' },
    { id: 7, name: 'Black Minimal Crossbody Bag', sku: 'BAG-CROS-017', price: 27.99, mrp: 34.99, stock: 33, drawing: 'handbag', color: '#2c2f33' },
].map((product) => ({ ...product, live: true }))

// items: [product id, quantity]. delivery 0 is free.
export const sampleOrders = [
    { id: 1213, at: 'Dec 24, 1:52 PM', name: 'Sabina Thakuri', address: 'Bharatpur, Chitwan', items: [[6, 2]], delivery: 2.5, status: 0, from: 'Facebook' },
    { id: 1212, at: 'Dec 24, 10:52 AM', name: 'Hema Budha', address: 'Dhangadhi, Kailali', items: [[8, 1]], delivery: 2.5, status: 0 },
    { id: 1211, at: 'Dec 24, 8:34 AM', name: 'Manish Basnet', address: 'Baneshwor, Kathmandu', items: [[9, 2]], delivery: 0, status: 0, from: 'Instagram bio' },
    { id: 1210, at: 'Dec 23, 7:09 PM', name: 'Jeevan Rawal', address: 'Nepalgunj, Banke', items: [[7, 1]], delivery: 2.5, status: 1, from: 'Instagram bio' },
    { id: 1209, at: 'Dec 23, 6:23 PM', name: 'Yubraj Regmi', address: 'Damauli, Tanahun', items: [[5, 2], [1, 2]], delivery: 0, status: 1, from: 'Facebook' },
    { id: 1208, at: 'Dec 23, 5:08 PM', name: 'Prabin Khatri', address: 'Dhangadhi, Kailali', items: [[7, 1]], delivery: 2.5, status: 1, from: 'Facebook' },
    { id: 1207, at: 'Dec 23, 4:45 PM', name: 'Gopal Bhandari', address: 'Butwal, Rupandehi', items: [[14, 1]], delivery: 2.5, status: 1, from: 'Instagram bio' },
    { id: 1206, at: 'Dec 23, 12:39 PM', name: 'Bishal Maharjan', address: 'Kirtipur, Kathmandu', items: [[16, 1], [4, 1]], delivery: 0, status: 1, from: 'TikTok video' },
]

export const sampleCustomers = [
    ['Sabina Thakuri', 'Bharatpur, Chitwan', 5, 344.43, 'Dec 24'],
    ['Hema Budha', 'Dhangadhi, Kailali', 4, 155.96, 'Dec 24'],
    ['Manish Basnet', 'Baneshwor, Kathmandu', 3, 153.96, 'Dec 24'],
    ['Jeevan Rawal', 'Nepalgunj, Banke', 2, 75.98, 'Dec 23'],
    ['Yubraj Regmi', 'Damauli, Tanahun', 4, 412.72, 'Dec 23'],
    ['Prabin Khatri', 'Dhangadhi, Kailali', 1, 30.49, 'Dec 23'],
    ['Gopal Bhandari', 'Butwal, Rupandehi', 3, 147.97, 'Dec 23'],
    ['Bishal Maharjan', 'Kirtipur, Kathmandu', 6, 549.41, 'Dec 23'],
].map(([name, area, orders, spent, last]) => ({ name, area, orders, spent, last }))

export const sampleLinks = [
    { name: 'Facebook', opens: 'your store', clicks: 759, orders: 30, sales: 2198.27, on: true },
    { name: 'Instagram bio', opens: 'your store', clicks: 557, orders: 25, sales: 1784.87, on: true },
    { name: 'TikTok video', opens: 'Blue Canvas Travel Holdall', clicks: 329, orders: 8, sales: 466.81, on: true },
    { name: 'October newsletter', opens: 'Bags', clicks: 76, orders: 0, sales: 0, on: false },
]
// Orders that came without a link.
export const directVisits = { orders: 25, sales: 1613.72 }

// The last 30 days up to Dec 24, and the 30 days before those.
export const days = {
    sales: [84.97, 196.48, 118.98, 287, 195.48, 149.27, 106.98, 195.95, 124.98, 139.28, 187.26, 192.56, 184.97, 140.16, 244.96, 93.98, 245.96, 162.09, 312.99, 71.97, 141.07, 90.99, 369.45, 458.44, 124.76, 109.77, 526.6, 192.96, 422.41, 190.95],
    orders: [2, 3, 2, 2, 2, 2, 2, 3, 2, 3, 4, 2, 3, 2, 3, 2, 4, 3, 3, 2, 3, 2, 4, 6, 2, 3, 5, 4, 5, 3],
    visitors: [79, 56, 96, 68, 54, 84, 76, 65, 70, 80, 104, 63, 79, 75, 76, 89, 81, 97, 93, 102, 96, 101, 101, 112, 83, 81, 98, 97, 99, 76],
}
export const daysBefore = {
    sales: [234.07, 124.48, 47.49, 31.5, 306.93, 105.47, 138.38, 82.98, 230.95, 277.44, 135.48, 156.98, 237.46, 112.75, 195.96, 138.48, 253.46, 164.47, 215.48, 130.5, 41.48, 74.98, 108.98, 132.86, 136.48, 155.47, 170.94, 290.45, 286.92, 86.98],
    orders: [3, 2, 1, 1, 5, 2, 2, 2, 3, 3, 2, 3, 2, 2, 3, 2, 3, 3, 4, 2, 2, 2, 2, 3, 2, 2, 4, 4, 4, 2],
    visitors: [71, 48, 69, 41, 85, 85, 62, 47, 78, 52, 44, 93, 88, 54, 53, 63, 84, 77, 100, 78, 72, 75, 73, 80, 57, 75, 94, 79, 92, 60],
}
