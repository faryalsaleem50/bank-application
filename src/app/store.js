import { configureStore, combineReducers } from '@reduxjs/toolkit'
import storage from 'redux-persist/lib/storage'
import { persistReducer, persistStore } from 'redux-persist'
import authReducer from './authSlice'
import balanceReducer from './balanceSlice'
import transactionReducer from './transactionSlice'

const rootReducer = combineReducers({
  auth: authReducer,
  balance: balanceReducer,
  transactions: transactionReducer,
})

const persistConfig = {
  key: 'root',
  storage,
  // agar sirf kuch slices chahie hon to yahan whitelist bhi de sakti ho
  // whitelist: ['balance', 'transactions'],
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
})

export const persistor = persistStore(store)
