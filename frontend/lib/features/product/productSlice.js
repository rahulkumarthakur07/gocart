import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '@/lib/api'

export const fetchProducts = createAsyncThunk('product/fetch', () => api('/api/products?brief=1'))

const productSlice = createSlice({
    name: 'product',
    initialState: {
        list: [],
        // idle | loading | ready | failed
        status: 'idle',
    },
    reducers: {
        // Prices or stock changed: StoreSync loads the list again on the next page that shows it.
        productsChanged: (state) => { state.status = 'idle' },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.status = 'loading'
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.list = action.payload
                state.status = 'ready'
            })
            .addCase(fetchProducts.rejected, (state) => {
                state.status = 'failed'
            })
    }
})

export const { productsChanged } = productSlice.actions

export default productSlice.reducer
