
import { createSlice } from '@reduxjs/toolkit'

const balanceSlice = createSlice({
  name: 'balance',
  initialState: {
    amount: 0,      
    loading: false,
  },
  reducers: {
    setBalance: (state, action) => {
      state.amount = action.payload
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    deposit: (state, action) => {
      state.amount += action.payload
    },
    withdraw: (state, action) => {
      if (state.amount >= action.payload) {
        state.amount -= action.payload
      }
    },
  },
})

export const { setBalance, setLoading, deposit, withdraw } = balanceSlice.actions
export default balanceSlice.reducer
