import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { deposit, withdraw, setLoading as setBalanceLoading } from '../app/balanceSlice'
import { logout, setLoading as setAuthLoading } from '../app/authSlice'
import { addTransaction, setLoading as setTransactionLoading } from '../app/transactionSlice'
import { supabase } from '../supabase'


export default function Dashboard() {
  const [amount, setAmount] = useState('')
  const dispatch = useDispatch()
  const { user } = useSelector(state => state.auth)
  const { amount: balance, loading: balanceLoading } = useSelector(state => state.balance)
  const { items: transactions, loading: transactionLoading } = useSelector(state => state.transactions)
  const [loading, setLoading] = useState(false)


  // Load transactions from Supabase
  useEffect(() => {
    loadTransactions()
  }, [])


  const loadTransactions = async () => {
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)
    
    // Update Redux with real data
    // dispatch(setTransactions(data || []))
  }


  const handleDeposit = async () => {
    const num = parseFloat(amount)
    if (num > 0 && num <= 100000) {
      setLoading(true)
      
      try {
        // Supabase Database Save
        const { data: authUser } = await supabase.auth.getUser()
        await supabase.from('transactions').insert([{
          user_id: authUser.user.id,
          type: 'deposit',
          amount: num,
          description: `Cash deposit $${num.toFixed(2)}`,
          balance_after: balance + num
        }])


        // Update Redux
        dispatch(deposit(num))
        dispatch(addTransaction({
          id: Date.now(),
          type: 'deposit',
          amount: num,
          date: new Date().toISOString().split('T')[0],
          description: `Cash deposit +$${num.toFixed(2)}`
        }))


        setAmount('')
        alert(`✅ $${num.toLocaleString()} deposited successfully!`)
      } catch (error) {
        alert('❌ Deposit failed: ' + error.message)
      }
      
      setLoading(false)
    }
  }


  const handleWithdraw = async () => {
    const num = parseFloat(amount)
    if (num > 0 && num <= balance) {
      setLoading(true)
      
      try {
        // Supabase Database Save
        const { data: authUser } = await supabase.auth.getUser()
        await supabase.from('transactions').insert([{
          user_id: authUser.user.id,
          type: 'withdraw',
          amount: num,
          description: `Cash withdrawal $${num.toFixed(2)}`,
          balance_after: balance - num
        }])


        // Update Redux
        dispatch(withdraw(num))
        dispatch(addTransaction({
          id: Date.now(),
          type: 'withdraw',
          amount: num,
          date: new Date().toISOString().split('T')[0],
          description: `Cash withdrawal -$${num.toFixed(2)}`
        }))


        setAmount('')
        alert(`✅ $${num.toLocaleString()} withdrawn successfully!`)
      } catch (error) {
        alert('❌ Withdrawal failed: ' + error.message)
      }
      
      setLoading(false)
    } else {
      alert('❌ Insufficient balance or invalid amount!')
    }
  }


  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      padding: '20px 0'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px', padding: '40px 0' }}>
          <h1 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '20px'
          }}>
            🏦 Digital Banking Dashboard
          </h1>
          <p style={{ color: '#666', fontSize: '20px' }}>
            Welcome back, <strong>{user?.email}</strong>
          </p>
        </div>


        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>
          
          {/* Balance Card */}
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '50px 40px',
            borderRadius: '30px',
            textAlign: 'center',
            boxShadow: '0 30px 60px rgba(102, 126, 234, 0.4)'
          }}>
            <h2 style={{ fontSize: '24px', marginBottom: '20px', opacity: 0.95 }}>
              💰 Current Balance
            </h2>
            <div style={{ 
              fontSize: '64px', 
              fontWeight: 'bold', 
              marginBottom: '10px',
              textShadow: '0 4px 8px rgba(0,0,0,0.3)'
            }}>
              ${balance.toLocaleString()}
            </div>
            <div style={{ fontSize: '18px', opacity: 0.9 }}>
              Available to spend
            </div>
          </div>


         


        </div>


        {/* Transaction Form */}
        <div style={{
          background: 'white',
          padding: '50px',
          borderRadius: '30px',
          boxShadow: '0 25px 50px rgba(0,0,0,0.1)',
          marginBottom: '40px'
        }}>
          <h3 style={{ fontSize: '28px', marginBottom: '35px', color: '#333' }}>
            💸 Quick Transactions
          </h3>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '2fr 1fr 1fr', 
            gap: '25px', 
            alignItems: 'end',
            marginBottom: '40px'
          }}>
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
                background: loading ? '#f8f9fa' : 'white'
              }}
            />
            
            <button
              onClick={handleDeposit}
              disabled={loading || !amount || parseFloat(amount) > 100000}
              style={{
                padding: '25px 30px',
                background: loading || !amount || parseFloat(amount) > 100000 ? '#6c757d' : 'linear-gradient(135deg, #28a745, #20c997)',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                fontSize: '20px',
                fontWeight: 'bold',
                cursor: loading || !amount || parseFloat(amount) > 100000 ? 'not-allowed' : 'pointer',
                boxShadow: '0 10px 30px rgba(40, 167, 69, 0.4)'
              }}
            >
              {loading ? '⏳' : '💳'} Deposit
            </button>
            
            <button
              onClick={handleWithdraw}
              disabled={loading || !amount || parseFloat(amount) > balance}
              style={{
                padding: '25px 30px',
                background: loading || !amount || parseFloat(amount) > balance ? '#dc3545' : 'linear-gradient(135deg, #007bff, #0056b3)',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                fontSize: '20px',
                fontWeight: 'bold',
                cursor: loading || !amount || parseFloat(amount) > balance ? 'not-allowed' : 'pointer',
                boxShadow: '0 10px 30px rgba(0, 123, 255, 0.4)'
              }}
            >
              {loading ? '⏳' : '💸'} Withdraw
            </button>
          </div>


   <button
  onClick={async () => {
    try {
      // 1. SUPABASE se logout
      await supabase.auth.signOut()
      
      // 2. Page refresh kar do (force reload)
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
    boxShadow: '0 8px 25px rgba(108, 117, 125, 0.4)'
  }}
>
  🚪 Logout
</button>

        </div>


        {/* Transaction History */}
        <div style={{
          background: 'white',
          padding: '50px',
          borderRadius: '30px',
          boxShadow: '0 25px 50px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ fontSize: '28px', marginBottom: '35px', color: '#333' }}>
            📊 Transaction History
          </h3>
          
          <div style={{ 
            maxHeight: '500px', 
            overflowY: 'auto',
            borderRadius: '20px',
            border: '1px solid #e9ecef'
          }}>
            {transactions.slice(0, 10).map((t) => (
              <div key={t.id} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '25px 30px',
                borderBottom: '1px solid #f1f3f4',
                transition: 'background 0.2s'
              }} onMouseEnter={(e) => e.currentTarget.style.background = '#f8f9fa'}
                 onMouseLeave={(e) => e.currentTarget.style.background = 'white'}>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    fontSize: '20px', 
                    fontWeight: 'bold',
                    color: t.type === 'deposit' ? '#28a745' : '#dc3545'
                  }}>
                    {t.type === 'deposit' ? '💳 Deposit' : '💸 Withdrawal'}
                  </div>
                  <div style={{ color: '#666', fontSize: '16px', marginTop: '5px' }}>
                    {t.description}
                  </div>
                </div>
                <div style={{ textAlign: 'right', minWidth: '200px' }}>
                  <div style={{ 
                    fontSize: '24px', 
                    fontWeight: 'bold',
                    color: t.type === 'deposit' ? '#28a745' : '#dc3545'
                  }}>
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