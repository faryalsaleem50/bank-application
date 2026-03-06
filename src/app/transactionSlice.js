import { createSlice } from '@reduxjs/toolkit'

const transactionSlice = createSlice({
  name: 'transactions',
  initialState: {
    items: [
      { id: 1, type: 'deposit', amount: 10000, date: '2026-03-07', description: 'Welcome Bonus' },
    ],
    loading: false
  },
  reducers: {
    addTransaction: (state, action) => {
      state.items.unshift(action.payload)  // New transaction top pe
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    }
  }
})

export const { addTransaction, setLoading } = transactionSlice.actions
export default transactionSlice.reducer
