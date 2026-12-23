// A cart holds "productId", or "productId:variantId" for a product with colors or sizes.
export const cartKey = (productId, variantId) => variantId ? `${productId}:${variantId}` : productId

// "Red / M" for an order item or a cart line's variant. Empty when nothing was chosen.
export const optionText = (item) => [item?.color, item?.size].filter(Boolean).join(' / ')
