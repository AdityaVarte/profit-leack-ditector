import { useState } from 'react'
import { addTransaction } from '../api/client'

const CATEGORIES = [
  'Rent', 'Salaries', 'Utilities', 'Marketing', 'Inventory',
  'Transport', 'Maintenance', 'Sales', 'Services', 'Online', 'Other'
]

export default function AddTransaction({ onSuccess, compact = false }) {
  const [form, setForm] = useState({ type: 'expense', amount: '', category: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      setError('Please enter a valid positive amount.')
      return
    }
    if (!form.category) {
      setError('Please select a category.')
      return
    }

    setLoading(true)
    try {
      const res = await addTransaction({ ...form, amount: Number(form.amount) })
      setSuccess('Transaction recorded! Rule engine analysed your data.')
      setForm({ type: 'expense', amount: '', category: '' })
      if (onSuccess) onSuccess(res.data.insights)
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className={`grid gap-4 ${compact ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {/* Type */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium">Type</label>
          <div className="flex gap-2">
            {['revenue', 'expense'].map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setForm(f => ({ ...f, type: t }))}
                className={`flex-1 py-2.5 rounded-lg border text-sm font-medium transition-all duration-200 capitalize ${
                  form.type === t
                    ? t === 'revenue'
                      ? 'bg-green-500/20 border-green-500/40 text-green-300'
                      : 'bg-red-500/20 border-red-500/40 text-red-300'
                    : 'border-surface-600 text-slate-400 hover:border-surface-500'
                }`}
              >
                {t === 'revenue' ? '📈 Revenue' : '📉 Expense'}
              </button>
            ))}
          </div>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium">Amount (₹)</label>
          <input
            type="number"
            id="tx-amount"
            placeholder="e.g. 5000"
            value={form.amount}
            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
            className="form-input"
            min="0.01"
            step="0.01"
          />
        </div>

        {/* Category */}
        <div className={compact ? '' : 'sm:col-span-2'}>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium">Category</label>
          <select
            id="tx-category"
            value={form.category}
            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            className="form-input"
          >
            <option value="">Select category…</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
          ⚠️ {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-xs">
          ✅ {success}
        </div>
      )}

      <button
        type="submit"
        id="btn-add-transaction"
        disabled={loading}
        className="btn-primary flex items-center gap-2"
      >
        {loading ? (
          <><span className="animate-spin">⏳</span> Analysing…</>
        ) : (
          <><span>+</span> Add Transaction</>
        )}
      </button>
    </form>
  )
}
