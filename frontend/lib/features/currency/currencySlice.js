import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'
import { api } from '@/lib/api'

export const fetchCurrencies = createAsyncThunk('currency/fetch', () => api('/api/currencies'))

const currencySlice = createSlice({
    name: 'currency',
    initialState: {
        // What stores can choose from.
        list: [],
        // The platform's own currency: plan prices, admin totals and the homepage. Null while loading.
        default: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchCurrencies.fulfilled, (state, action) => {
            state.list = action.payload.currencies
            state.default = action.payload.default
        })
    }
})

export const useDefaultCurrency = () => useSelector((state) => state.currency.default)

export default currencySlice.reducer
