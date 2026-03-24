import { useState, useEffect, useCallback } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'
import { getTransactions, getCategories } from '../api/client'
import AddTransaction from '../components/AddTransaction'
import AddInventory from '../components/AddInventory'
import CategoryBreakdown from '../components/CategoryBreakdown'

function KPICard({ title, value, icon, color, sub }) {
  return (
    <div className={`glass-card p-5 animate-fade-in ${color}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-extrabold mt-1 text-white">
            ₹{Number(value).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
        </div>
        <div className="text-3xl opacity-80">{icon}</div>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-4 py-3 text-xs">
        <p className="text-slate-400 mb-2">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }} className="font-semibold">
            {p.name}: ₹{Number(p.value).toLocaleString('en-IN')}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('transaction') // 'transaction' | 'inventory'

  const fetchData = useCallback(async () => {
    try {
      const [txRes, catRes] = await Promise.all([getTransactions(), getCategories()])
      setTransactions(txRes.data)
      setCategories(catRes.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  // KPIs
  const revenue = transactions.filter(t => t.type === 'revenue').reduce((s, t) => s + t.amount, 0)
  const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const profit = revenue - expenses
  const profitColor = profit >= 0 ? 'glow-green' : 'glow-red'

  // Chart data — last 5 entries chronologically
  const chartData = [...transactions]
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    .slice(-5)
    .map((t, i) => ({
      name: `#${i + 1}`,
      Revenue: t.type === 'revenue' ? t.amount : 0,
      Expense: t.type === 'expense' ? t.amount : 0,
      category: t.category,
    }))

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold gradient-text">Business Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Real-time financial health overview</p>
      </div>

      {/* KPIs */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1,2,3].map(i => (
            <div key={i} className="glass-card p-5 h-24 animate-pulse bg-surface-800/50" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KPICard title="Total Revenue" value={revenue} icon="💰" color="glow-green" sub="All time revenue" />
          <KPICard title="Total Expenses" value={expenses} icon="📉" color="glow-red" sub="All time expenses" />
          <KPICard title="Net Profit" value={profit} icon={profit >= 0 ? '✅' : '⚠️'} color={profitColor} sub={profit >= 0 ? 'Profitable' : 'In the red'} />
        </div>
      )}

      {/* Chart */}
      <div className="glass-card p-6">
        <h2 className="text-base font-semibold text-slate-200 mb-4">📈 Transaction Trend (Last 5 Entries)</h2>
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-slate-600 text-sm">
            No transaction data yet. Add some below.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
              <Line type="monotone" dataKey="Revenue" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e', r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="Expense" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Category Breakdown */}
      {categories.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold text-slate-200 mb-1">📊 Expense Category Breakdown</h2>
          <p className="text-xs text-slate-500 mb-4">
            Highest contributor: <span className="text-yellow-400 font-semibold">
              {categories[0]?.category} ({categories[0]?.percentage}%)
            </span>
          </p>
          <CategoryBreakdown data={categories} />
        </div>
      )}

      {/* Add Data Forms */}
      <div className="glass-card p-6">
        <div className="flex gap-2 mb-5">
          <button
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
              tab === 'transaction'
                ? 'nav-active text-brand-300 border-brand-500/30'
                : 'text-slate-400 border-transparent hover:border-surface-600'
            }`}
            onClick={() => setTab('transaction')}
          >
            💳 Add Transaction
          </button>
          <button
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
              tab === 'inventory'
                ? 'nav-active text-brand-300 border-brand-500/30'
                : 'text-slate-400 border-transparent hover:border-surface-600'
            }`}
            onClick={() => setTab('inventory')}
          >
            📦 Add Inventory
          </button>
        </div>

        {tab === 'transaction' ? (
          <AddTransaction onSuccess={fetchData} />
        ) : (
          <AddInventory onSuccess={fetchData} />
        )}
      </div>
    </div>
  )
}
