import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setLoading, setSession } from '../app/authSlice'
import { supabase } from '../supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const dispatch = useDispatch()
  const loading = useSelector(state => state.auth.loading)

  // Email/Password Auth
  const handleAuth = async () => {
    dispatch(setLoading(true))
    try {
      const { data, error } = isSignup 
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password })

      if (error) throw error
      
      if (isSignup) {
        alert('✅ Check your email for confirmation!')
      } else {
        dispatch(setSession(data.session))
        alert('✅ Login successful!')
      }
    } catch (error) {
      alert('❌ ' + error.message)
    }
    dispatch(setLoading(false))
  }

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        padding: '40px',
        borderRadius: '20px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
        maxWidth: '450px',
        width: '100%'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{
            color: '#333',
            fontSize: '28px',
            fontWeight: 'bold',
            marginBottom: '10px'
          }}>
            🏦 Digital Bank
          </h1>
          <p style={{ color: '#666', margin: 0 }}>
            {isSignup ? 'Create your account' : 'Welcome back'}
          </p>
        </div>

        {/* Toggle Login/Signup */}
        <div style={{
          display: 'flex',
          background: '#f8f9fa',
          borderRadius: '12px',
          marginBottom: '25px',
          overflow: 'hidden'
        }}>
          <button
            onClick={() => setIsSignup(false)}
            style={{
              flex: 1,
              padding: '15px',
              border: 'none',
              background: isSignup ? '#f8f9fa' : '#007bff',
              color: isSignup ? '#666' : 'white',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Login
          </button>
          <button
            onClick={() => setIsSignup(true)}
            style={{
              flex: 1,
              padding: '15px',
              border: 'none',
              background: !isSignup ? '#f8f9fa' : '#28a745',
              color: !isSignup ? '#666' : 'white',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Sign Up
          </button>
        </div>

        {/* Email/Password Form */}
        <div style={{ marginBottom: '20px' }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            style={{
              width: '100%',
              padding: '15px 20px',
              border: '2px solid #e9ecef',
              borderRadius: '12px',
              fontSize: '16px',
              marginBottom: '15px',
              boxSizing: 'border-box'
            }}
          />
          
          <input
            type="password"
            placeholder={isSignup ? "Create password (8+ chars)" : "Password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            style={{
              width: '100%',
              padding: '15px 20px',
              border: '2px solid #e9ecef',
              borderRadius: '12px',
              fontSize: '16px',
              boxSizing: 'border-box'
            }}
          />
          
          <button
            onClick={handleAuth}
            disabled={loading || !email || !password}
            style={{
              width: '100%',
              padding: '16px',
              background: loading || !email || !password ? '#6c757d' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: '600',
              cursor: loading || !email || !password ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? '⏳ Please wait...' : (isSignup ? '🚀 Create Account' : '🔐 Sign In')}
          </button>
        </div>

        {/* Features Preview */}
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <p style={{ color: '#666', fontSize: '14px', marginBottom: '10px' }}>
            Secure banking app with Supabase
          </p>
        </div>
      </div>
    </div>
  )
}
