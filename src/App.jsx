import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import { supabase } from './supabase'

function App() {
  const [initialLoading, setInitialLoading] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    // Page refresh ke baad check karo - user logged in hai ya nahi
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session)
      setInitialLoading(false)
    })

    // Real-time auth changes track karo
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsLoggedIn(!!session)
      setInitialLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Loading screen jab tak check ho raha hai
  if (initialLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          padding: '40px',
          background: 'white',
          borderRadius: '20px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
        }}>
          <h2>Loading...</h2>
        </div>
      </div>
    )
  }

  // Logged in hai to Dashboard, nahi to Login
  return isLoggedIn ? <Dashboard /> : <Login />
}

export default App
