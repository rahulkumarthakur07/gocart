import { createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        total: 0,
        // By cartKey from lib/options.js.
        cartItems: {},
    },
    reducers: {
        setCart: (state, action) => {
            state.cartItems = action.payload
            state.total = Object.values(action.payload).reduce((sum, quantity) => sum + quantity, 0)
        },
        addToCart: (state, action) => {
            const { key } = action.payload
            if (state.cartItems[key]) {
                state.cartItems[key]++
            } else {
                state.cartItems[key] = 1
            }
            state.total += 1
        },
        removeFromCart: (state, action) => {
            const { key } = action.payload
            if (!state.cartItems[key]) return
            state.cartItems[key]--
            if (state.cartItems[key] === 0) {
                delete state.cartItems[key]
            }
            state.total -= 1
        },
        deleteItemFromCart: (state, action) => {
            const { key } = action.payload
            state.total -= state.cartItems[key] ? state.cartItems[key] : 0
            delete state.cartItems[key]
        },
        clearCart: (state) => {
            state.cartItems = {}
            state.total = 0
        },
    }
})

export const { setCart, addToCart, removeFromCart, clearCart, deleteItemFromCart } = cartSlice.actions

export default cartSlice.reducer
