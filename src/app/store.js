import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import balanceReducer from './balanceSlice'
import transactionReducer from './transactionSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    balance: balanceReducer,
    transactions: transactionReducer  // ← YE ADD
  },
})
