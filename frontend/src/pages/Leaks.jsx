import { useState, useEffect, useCallback } from 'react'
import { getInsights } from '../api/client'
import AddTransaction from '../components/AddTransaction'

function priorityStyles(label) {
  switch (label?.toUpperCase()) {
    case 'HIGH':   return { card: 'glow-red border-red-500/30',   badge: 'badge-high',   dot: 'bg-red-500',    icon: '🔴' }
    case 'MEDIUM': return { card: 'glow-yellow border-yellow-500/30', badge: 'badge-medium', dot: 'bg-yellow-500', icon: '🟡' }
    default:       return { card: 'glow-green border-green-500/30', badge: 'badge-low',   dot: 'bg-green-500',  icon: '🟢' }
  }
}

function InsightCard({ insight, index }) {
  const styles = priorityStyles(insight.priority_label)
  const confidencePct = Math.round((insight.confidence || 0) * 100)

  return (
    <div className={`glass-card p-5 border animate-slide-up ${styles.card}`}
      style={{ animationDelay: `${index * 80}ms` }}>
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg flex-shrink-0">{styles.icon}</span>
          <p className="text-sm font-semibold text-slate-100 truncate">{insight.message}</p>
        </div>
        <span className={styles.badge}>{insight.priority_label}</span>
      </div>

      {/* Cause */}
      <p className="text-xs text-slate-400 mb-3 pl-7">{insight.cause}</p>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-3 pl-7">
        <div className="bg-surface-800/60 rounded-lg px-3 py-2 text-center">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider">Loss</p>
          <p className="text-sm font-bold text-red-400">
            ₹{Number(insight.loss_amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </div>
        <div className="bg-surface-800/60 rounded-lg px-3 py-2 text-center">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider">Priority</p>
          <p className="text-sm font-bold text-brand-300">{insight.priority_score?.toFixed(2)}</p>
        </div>
        <div className="bg-surface-800/60 rounded-lg px-3 py-2 text-center">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider">Confidence</p>
          <p className="text-sm font-bold text-slate-300">{confidencePct}%</p>
        </div>
      </div>

      {/* Confidence bar */}
      <div className="pl-7 mb-3">
        <div className="w-full bg-surface-700 rounded-full h-1.5">
          <div
            className="h-1.5 rounded-full transition-all duration-500"
            style={{
              width: `${confidencePct}%`,
              background: `linear-gradient(90deg, #38bdf8, #818cf8)`,
            }}
          />
        </div>
      </div>

      {/* Action */}
      <div className="pl-7 flex items-start gap-2 bg-surface-800/40 rounded-lg px-3 py-2">
        <span className="text-sm">💡</span>
        <p className="text-xs text-brand-300 font-medium">{insight.action}</p>
      </div>
    </div>
  )
}

export default function Leaks() {
  const [insights, setInsights] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchInsights = useCallback(async () => {
    try {
      const res = await getInsights()
      // Show only top 3 most recent
      setInsights(res.data.slice(0, 3))
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { fetchInsights() }, [fetchInsights])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchInsights()
  }

  const handleTransactionAdded = (newInsights) => {
    if (newInsights && newInsights.length > 0) {
      setInsights(newInsights.slice(0, 3))
    } else {
      fetchInsights()
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold gradient-text">🔍 Profit Leak Detector</h1>
          <p className="text-slate-500 text-sm mt-1">AI-powered detection of your top financial leaks</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="btn-secondary flex items-center gap-2 flex-shrink-0"
        >
          <span className={refreshing ? 'animate-spin' : ''}>↻</span>
          Refresh
        </button>
      </div>

      {/* Insights grid */}
      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="glass-card p-5 h-40 animate-pulse bg-surface-800/50" />
          ))}
        </div>
      ) : insights.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-4xl mb-3">✅</p>
          <p className="text-slate-300 font-semibold">No profit leaks detected!</p>
          <p className="text-slate-500 text-sm mt-2">Add more transactions to enable deeper analysis.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Showing <span className="text-brand-400 font-semibold">{insights.length}</span> active leak{insights.length !== 1 ? 's' : ''} — sorted by priority score
          </p>
          {insights.map((insight, i) => (
            <InsightCard key={insight.id || i} insight={insight} index={i} />
          ))}
        </div>
      )}

      {/* Quick add transaction to trigger analysis */}
      <div className="glass-card p-6">
        <h2 className="text-base font-semibold text-slate-200 mb-1">⚡ Quick Add Transaction</h2>
        <p className="text-xs text-slate-500 mb-4">Adding data automatically re-runs the rule engine</p>
        <AddTransaction onSuccess={(insights) => handleTransactionAdded(insights)} compact />
      </div>
    </div>
  )
}
