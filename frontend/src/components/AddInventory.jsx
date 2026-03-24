import { useState } from 'react'
import { addInventory } from '../api/client'

export default function AddInventory({ onSuccess }) {
  const [form, setForm] = useState({
    item: '',
    value: '',
    quantity: '',
    last_sold_date: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (field) => (e) =>
    setForm(f => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.item.trim()) { setError('Item name is required.'); return }
    if (!form.value || Number(form.value) <= 0) { setError('Value must be a positive number.'); return }
    if (form.quantity === '' || Number(form.quantity) < 0) { setError('Quantity must be 0 or more.'); return }
    if (!form.last_sold_date) { setError('Last sold date is required.'); return }

    setLoading(true)
    try {
      const res = await addInventory({
        item: form.item.trim(),
        value: Number(form.value),
        quantity: Number(form.quantity),
        last_sold_date: form.last_sold_date,
      })
      setSuccess('Inventory item recorded!')
      setForm({ item: '', value: '', quantity: '', last_sold_date: '' })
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Item name */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium">Item Name</label>
          <input
            type="text"
            id="inv-item"
            placeholder="e.g. Laptop Stock"
            value={form.item}
            onChange={handleChange('item')}
            className="form-input"
          />
        </div>

        {/* Value per unit */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium">Value per Unit (₹)</label>
          <input
            type="number"
            id="inv-value"
            placeholder="e.g. 15000"
            value={form.value}
            onChange={handleChange('value')}
            className="form-input"
            min="0.01"
            step="0.01"
          />
        </div>

        {/* Quantity */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium">Quantity in Stock</label>
          <input
            type="number"
            id="inv-quantity"
            placeholder="e.g. 10"
            value={form.quantity}
            onChange={handleChange('quantity')}
            className="form-input"
            min="0"
            step="1"
          />
        </div>

        {/* Last sold date */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-medium">Last Sold Date</label>
          <input
            type="date"
            id="inv-last-sold"
            value={form.last_sold_date}
            onChange={handleChange('last_sold_date')}
            className="form-input"
            max={new Date().toISOString().split('T')[0]}
          />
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
        id="btn-add-inventory"
        disabled={loading}
        className="btn-primary flex items-center gap-2"
      >
        {loading ? (
          <><span className="animate-spin">⏳</span> Recording…</>
        ) : (
          <><span>📦</span> Add Inventory Item</>
        )}
      </button>
    </form>
  )
}
