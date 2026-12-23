import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '@/lib/api'

export const fetchProducts = createAsyncThunk('product/fetch', () => api('/api/products'))

const productSlice = createSlice({
    name: 'product',
    initialState: {
        list: [],
        // idle | loading | ready | failed
        status: 'idle',
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                if (state.status !== 'ready') state.status = 'loading'
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.list = action.payload
                state.status = 'ready'
            })
            .addCase(fetchProducts.rejected, (state) => {
                if (state.status !== 'ready') state.status = 'failed'
            })
    }
})

export default productSlice.reducer
