import { createSlice } from '@reduxjs/toolkit'

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    session: null,
    loading: false
  },
  reducers: {
    setSession: (state, action) => {
      state.session = action.payload
      state.user = action.payload?.user || null
    },
    setLoading: (state, action) => {     
      state.loading = action.payload
    },

logout: (state) => {
  state.session = null
  state.user = null
  state.loading = false


    }
  }
})

export const { setSession, setLoading, logout } = authSlice.actions  // ← YE EXPORT
export default authSlice.reducer
