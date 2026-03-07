// src/components/Dashboard.jsx
import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { deposit, withdraw, setBalance } from '../app/balanceSlice'
import { setTransactions } from '../app/transactionSlice'
import { supabase } from '../supabase'

export default function Dashboard() {
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)

  const dispatch = useDispatch()
  const { user: reduxUser } = useSelector((state) => state.auth)
  const { amount: balance } = useSelector((state) => state.balance)
  const { items: transactions } = useSelector((state) => state.transactions)


  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const { data: authUser, error: userError } = await supabase.auth.getUser()
        if (userError || !authUser?.user) {
          dispatch(setBalance(0))
          dispatch(setTransactions([]))
          return
        }

        const userId = authUser.user.id

        const { data, error: txError } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (txError) throw txError

        if (data && data.length > 0) {
          const latest = data[0]
          dispatch(setBalance(Number(latest.balance_after)))
          dispatch(
            setTransactions(
              data.slice(0, 10).map((t) => ({
                id: t.id,
                type: t.type,
                amount: Number(t.amount),
                date: t.created_at,
                description: t.description,
              }))
            )
          )
        } else {
          dispatch(setBalance(0))
          dispatch(setTransactions([]))
        }
      } catch (err) {
        console.error('Error loading data', err)
        dispatch(setBalance(0))
        dispatch(setTransactions([]))
      }
    }

    loadInitialData()
  }, [dispatch])

  // 2) Deposit
  const handleDeposit = async () => {
    const num = parseFloat(amount)
    if (!num || num <= 0 || num > 100000) return

    setLoading(true)
    try {
      const { data: authUser, error: userError } = await supabase.auth.getUser()
      if (userError || !authUser?.user) throw new Error('User not found')

      const userId = authUser.user.id

      const { error: insertError } = await supabase.from('transactions').insert([
        {
          user_id: userId,
          type: 'deposit',
          amount: num,
          description: `Cash deposit $${num.toFixed(2)}`,
          balance_after: balance + num,
        },
      ])

      if (insertError) throw insertError

      dispatch(deposit(num))

      const newTx = {
        id: Date.now(), // local UI id
        type: 'deposit',
        amount: num,
        date: new Date().toISOString(),
        description: `Cash deposit +$${num.toFixed(2)}`,
      }

      dispatch(setTransactions([newTx, ...transactions].slice(0, 10)))

      setAmount('')
      alert(`✅ $${num.toLocaleString()} deposited successfully!`)
    } catch (error) {
      alert('❌ Deposit failed: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // 3) Withdraw
  const handleWithdraw = async () => {
    const num = parseFloat(amount)
    if (!num || num <= 0) return

    if (num > balance) {
      alert('❌ Insufficient balance or invalid amount!')
      return
    }

    setLoading(true)
    try {
      const { data: authUser, error: userError } = await supabase.auth.getUser()
      if (userError || !authUser?.user) throw new Error('User not found')

      const userId = authUser.user.id

      const { error: insertError } = await supabase.from('transactions').insert([
        {
          user_id: userId,
          type: 'withdraw',
          amount: num,
          description: `Cash withdrawal $${num.toFixed(2)}`,
          balance_after: balance - num,
        },
      ])

      if (insertError) throw insertError

      dispatch(withdraw(num))

      const newTx = {
        id: Date.now(),
        type: 'withdraw',
        amount: num,
        date: new Date().toISOString(),
        description: `Cash withdrawal -$${num.toFixed(2)}`,
      }

      dispatch(setTransactions([newTx, ...transactions].slice(0, 10)))

      setAmount('')
      alert(`✅ $${num.toLocaleString()} withdrawn successfully!`)
    } catch (error) {
      alert('❌ Withdrawal failed: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // 4) UI
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        padding: '20px 0',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px', padding: '40px 0' }}>
          <h1
            style={{
              fontSize: '48px',
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #667eea, #764ba2)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '20px',
            }}
          >
            🏦 Digital Banking Dashboard
          </h1>
          <p style={{ color: '#666', fontSize: '20px' }}>
            Welcome back, <strong>{reduxUser?.email}</strong>
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '30px',
            marginBottom: '40px',
          }}
        >
          {/* Balance Card */}
          <div
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '50px 40px',
              borderRadius: '30px',
              textAlign: 'center',
              boxShadow: '0 30px 60px rgba(102, 126, 234, 0.4)',
            }}
          >
            <h2 style={{ fontSize: '24px', marginBottom: '20px', opacity: 0.95 }}>💰 Current Balance</h2>
            <div
              style={{
                fontSize: '64px',
                fontWeight: 'bold',
                marginBottom: '10px',
                textShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
              }}
            >
              ${balance.toLocaleString()}
            </div>
            <div style={{ fontSize: '18px', opacity: 0.9 }}>Available to spend</div>
          </div>
        </div>

        {/* Transaction Form */}
        <div
          style={{
            background: 'white',
            padding: '50px',
            borderRadius: '30px',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
            marginBottom: '40px',
          }}
        >
          <h3 style={{ fontSize: '28px', marginBottom: '35px', color: '#333' }}>💸 Quick Transactions</h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr',
              gap: '25px',
              alignItems: 'end',
              marginBottom: '40px',
            }}
          >
            <input
              type="number"
              placeholder="Enter amount (Max $100,000)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={loading}
              style={{
                padding: '25px 30px',
                border: '3px solid #e9ecef',
                borderRadius: '20px',
                fontSize: '24px',
                textAlign: 'center',
                background: loading ? '#f8f9fa' : 'white',
              }}
            />

            <button
              onClick={handleDeposit}
              disabled={loading || !amount || parseFloat(amount) > 100000}
              style={{
                padding: '25px 30px',
                background:
                  loading || !amount || parseFloat(amount) > 100000
                    ? '#6c757d'
                    : 'linear-gradient(135deg, #28a745, #20c997)',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                fontSize: '20px',
                fontWeight: 'bold',
                cursor:
                  loading || !amount || parseFloat(amount) > 100000 ? 'not-allowed' : 'pointer',
                boxShadow: '0 10px 30px rgba(40, 167, 69, 0.4)',
              }}
            >
              {loading ? '⏳' : '💳'} Deposit
            </button>

            <button
              onClick={handleWithdraw}
              disabled={loading || !amount || parseFloat(amount) > balance}
              style={{
                padding: '25px 30px',
                background:
                  loading || !amount || parseFloat(amount) > balance
                    ? '#dc3545'
                    : 'linear-gradient(135deg, #007bff, #0056b3)',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                fontSize: '20px',
                fontWeight: 'bold',
                cursor:
                  loading || !amount || parseFloat(amount) > balance ? 'not-allowed' : 'pointer',
                boxShadow: '0 10px 30px rgba(0, 0, 255, 0.4)',
              }}
            >
              {loading ? '⏳' : '💸'} Withdraw
            </button>
          </div>

          <button
            onClick={async () => {
              try {
                await supabase.auth.signOut()
                window.location.href = '/'
              } catch (error) {
                console.log('Logout error:', error)
              }
            }}
            style={{
              padding: '18px 50px',
              background: 'linear-gradient(135deg, #6c757d, #495057)',
              color: 'white',
              border: 'none',
              borderRadius: '15px',
              fontSize: '18px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 8px 25px rgba(108, 117, 125, 0.4)',
            }}
          >
            🚪 Logout
          </button>
        </div>

        {/* Transaction History */}
        <div
          style={{
            background: 'white',
            padding: '50px',
            borderRadius: '30px',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
          }}
        >
          <h3 style={{ fontSize: '28px', marginBottom: '35px', color: '#333' }}>📊 Transaction History</h3>

          <div
            style={{
              maxHeight: '500px',
              overflowY: 'auto',
              borderRadius: '20px',
              border: '1px solid #e9ecef',
            }}
          >
            {transactions.slice(0, 10).map((t) => (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '25px 30px',
                  borderBottom: '1px solid #f1f3f4',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f8f9fa')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      color: t.type === 'deposit' ? '#28a745' : '#dc3545',
                    }}
                  >
                    {t.type === 'deposit' ? '💳 Deposit' : '💸 Withdrawal'}
                  </div>
                  <div style={{ color: '#666', fontSize: '16px', marginTop: '5px' }}>
                    {t.description}
                  </div>
                </div>
                <div style={{ textAlign: 'right', minWidth: '200px' }}>
                  <div
                    style={{
                      fontSize: '24px',
                      fontWeight: 'bold',
                      color: t.type === 'deposit' ? '#28a745' : '#dc3545',
                    }}
                  >
                    {t.type === 'deposit' ? '+' : '-'}${t.amount.toLocaleString()}
                  </div>
                  <div style={{ fontSize: '14px', color: '#999', marginTop: '5px' }}>
                    {new Date(t.date).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {transactions.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
              <div style={{ fontSize: '48px', marginBottom: '20px' }}>📭</div>
              <h4>No transactions yet</h4>
              <p>Make your first deposit to get started!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
