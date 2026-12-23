import { api } from "./api"
import { notify } from "./notify"

// The categories that have something to buy, for the shop filter and the homepage chips.
export const categoriesOf = (products) => [...new Set(products.map((product) => product.category))].sort((a, b) => a.localeCompare(b))

export const categoryHref = (category) => `/shop?category=${encodeURIComponent(category)}`

// A category in the seller's dashboard.
export const storeCategoryHref = (name) => `/store/categories/${encodeURIComponent(name)}`

// Resolves to null if the seller changes their mind or it fails.
export const deleteCategory = async ({ name }) => confirm(`Delete ${name}?`)
    ? notify(api(`/api/vendor/categories/${encodeURIComponent(name)}`, { method: 'DELETE' }), 'Deleting category...', 'Category deleted')
    : null
