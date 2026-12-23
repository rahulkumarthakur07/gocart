import { getStoredUser } from "./auth-client"

export const isStaff = (user) => Boolean(user?.staff && !user.store)

// Whether the signed-in user may do this in the store. Owners may do everything. This only
// decides what to show: the API checks every request itself. Use it on pages inside
// StoreLayout, which refreshes the stored user and starts the page again if this changed.
export function can(...permissions) {
    const user = getStoredUser()
    return !isStaff(user) || permissions.some((name) => user.staff.permissions.includes(name))
}

export const roleNames = { MANAGER: 'Manager', INVENTORY: 'Inventory', ORDERS: 'Orders', SUPPORT: 'Support' }

export const permissionNames = {
    'products.read': 'See products',
    'products.write': 'Add and edit products',
    'inventory.read': 'See stock',
    'inventory.write': 'Change stock',
    'orders.read': 'See orders',
    'orders.write': 'Update and cancel orders',
    'customers.read': 'See customers',
    'shipping.write': 'Ship orders',
    'reviews.read': 'See reviews',
    'reviews.reply': 'Reply to reviews',
}
