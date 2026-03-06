import { createSlice } from '@reduxjs/toolkit'

const balanceSlice = createSlice({
  name: 'balance',
  initialState: {
    amount: 10000,  // Starting balance $10,000
    loading: false
  },
  reducers: {
    deposit: (state, action) => {
      state.amount += action.payload
    },
    withdraw: (state, action) => {
      if (state.amount >= action.payload) {
        state.amount -= action.payload
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    }
  }
})

export const { deposit, withdraw, setLoading } = balanceSlice.actions
export default balanceSlice.reducer
