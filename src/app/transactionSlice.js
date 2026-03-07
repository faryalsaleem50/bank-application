import { createSlice } from '@reduxjs/toolkit'

const transactionSlice = createSlice({
  name: 'transactions',
  initialState: {
    items: [],      
    loading: false,
  },
  reducers: {
    setTransactions: (state, action) => {
      state.items = action.payload
    },
    addTransaction: (state, action) => {
      state.items = [action.payload, ...state.items]
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    clearTransactions: (state) => {
      state.items = []
    },
  },
})

export const { setTransactions, addTransaction, setLoading, clearTransactions } =
  transactionSlice.actions
export default transactionSlice.reducer
