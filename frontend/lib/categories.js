// The categories that have something to buy, for the shop filter and the homepage chips.
export const categoriesOf = (products) => [...new Set(products.map((product) => product.category))].sort((a, b) => a.localeCompare(b))

export const categoryHref = (category) => `/shop?category=${encodeURIComponent(category)}`
