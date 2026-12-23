import { useState } from "react"
import { useSelector } from "react-redux"
import { cartKey } from "./options"

// The color and size a shopper picks on a product page, and what they mean for the cart.
export function useProductOptions(product) {
    const cart = useSelector((state) => state.cart.cartItems)
    const { colors, sizes, variants } = product
    const hasOptions = variants.length > 0
    const stockOf = (colorId, size) => variants.find((variant) => variant.colorId === colorId && variant.size === size)?.quantity ?? 0

    // Starts on the first color that is in stock. A size is the shopper's choice, unless there is one.
    const [colorId, setColorId] = useState(() => (colors.find(({ id }) => variants.some((variant) => variant.colorId === id && variant.quantity > 0)) || colors[0])?.id ?? null)
    const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : null)
    const color = colors.find(({ id }) => id === colorId)
    const images = color?.images.length ? color.images : product.images
    const [mainImage, setMainImage] = useState(images[0])

    const needsSize = sizes.length > 0 && !size
    const variant = needsSize ? null : variants.find((item) => item.colorId === colorId && item.size === size)
    const key = cartKey(product.id, variant?.id)
    const inCart = !needsSize && cart[key]
    const available = !hasOptions ? product.quantity : variant ? variant.quantity : variants.filter((item) => item.colorId === colorId).reduce((sum, item) => sum + item.quantity, 0)
    const inStock = product.inStock && available > 0

    const pickColor = (picked) => {
        setColorId(picked.id)
        setMainImage((picked.images.length ? picked.images : product.images)[0])
    }

    return { colors, sizes, hasOptions, stockOf, colorId, color, pickColor, size, setSize, images, mainImage, setMainImage, needsSize, key, inCart, available, inStock }
}
