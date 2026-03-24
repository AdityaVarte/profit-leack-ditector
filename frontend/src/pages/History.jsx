import { useState, useEffect, useCallback } from 'react'
import { getInsights } from '../api/client'

function timeAgo(isoString) {
  const diff = Date.now() - new Date(isoString).getTime()
  const m = Math.floor(diff / 60000)
  const h = Math.floor(m / 60)
  const d = Math.floor(h / 24)
  if (d > 0) return `${d}d ago`
  if (h > 0) return `${h}h ago`
  if (m > 0) return `${m}m ago`
  return 'just now'
}

function priorityColors(label) {
  switch (label?.toUpperCase()) {
    case 'HIGH':   return { dot: 'bg-red-500',    text: 'text-red-400',    bg: 'bg-red-500/10' }
    case 'MEDIUM': return { dot: 'bg-yellow-500', text: 'text-yellow-400', bg: 'bg-yellow-500/10' }
    default:       return { dot: 'bg-green-500',  text: 'text-green-400',  bg: 'bg-green-500/10' }
  }
}

export default function History() {
  const [insights, setInsights] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')

  const fetchInsights = useCallback(async () => {
    try {
      const res = await getInsights()
      setInsights(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchInsights() }, [fetchInsights])

  const filtered = filter === 'ALL'
    ? insights
    : insights.filter(i => (i.priority_label || 'LOW').toUpperCase() === filter)

  const totalLoss = insights.reduce((s, i) => s + (i.loss_amount || 0), 0)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold gradient-text">📋 Alert History</h1>
        <p className="text-slate-500 text-sm mt-1">Complete log of all detected profit leaks</p>
      </div>

      {/* Summary stat */}
      {!loading && insights.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="glass-card p-4 text-center">
            <p className="text-2xl font-extrabold text-white">{insights.length}</p>
            <p className="text-xs text-slate-500 mt-1">Total Alerts</p>
          </div>
          <div className="glass-card p-4 text-center glow-red">
            <p className="text-2xl font-extrabold text-red-400">
              ₹{Number(totalLoss).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </p>
            <p className="text-xs text-slate-500 mt-1">Total Potential Loss</p>
          </div>
          <div className="glass-card p-4 text-center sm:col-span-1 col-span-2">
            <p className="text-2xl font-extrabold text-red-400">
              {insights.filter(i => i.priority_label === 'HIGH').length}
            </p>
            <p className="text-xs text-slate-500 mt-1">High Priority</p>
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
              filter === f
                ? 'nav-active text-brand-300 border-brand-500/30'
                : 'text-slate-400 border-surface-600 hover:border-surface-500'
            }`}
          >
            {f}
            {f !== 'ALL' && (
              <span className="ml-1.5 opacity-60">
                ({insights.filter(i => (i.priority_label || 'LOW').toUpperCase() === f).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Alert list */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="glass-card p-4 h-16 animate-pulse bg-surface-800/50" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-slate-300 font-semibold">
            {insights.length === 0 ? 'No alerts yet' : `No ${filter} alerts found`}
          </p>
          <p className="text-slate-500 text-sm mt-2">
            {insights.length === 0
              ? 'Add transactions and inventory data to start detecting leaks.'
              : 'Try a different filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((insight, i) => {
            const colors = priorityColors(insight.priority_label)
            return (
              <div
                key={insight.id || i}
                className="glass-card p-4 flex items-start gap-4 animate-slide-up hover:border-surface-500/60 transition-all duration-200"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                {/* Dot */}
                <div className="flex flex-col items-center pt-1 flex-shrink-0">
                  <div className={`w-2.5 h-2.5 rounded-full ${colors.dot} flex-shrink-0 mt-0.5`} />
                  {i < filtered.length - 1 && (
                    <div className="w-px flex-1 bg-surface-700 mt-2 min-h-4" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-slate-200 leading-snug">{insight.message}</p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
                        {insight.priority_label || 'LOW'}
                      </span>
                      <span className="text-xs text-slate-600">{timeAgo(insight.timestamp)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{insight.cause}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                    <span>💸 Loss: <span className="text-red-400 font-semibold">₹{Number(insight.loss_amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span></span>
                    <span>⚡ Priority: <span className="text-brand-400 font-semibold">{insight.priority_score?.toFixed(2)}</span></span>
                    <span>🎯 Confidence: <span className="text-slate-300 font-semibold">{Math.round((insight.confidence || 0) * 100)}%</span></span>
                  </div>
                  {insight.action && (
                    <p className="text-xs text-brand-400 mt-1.5">💡 {insight.action}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
