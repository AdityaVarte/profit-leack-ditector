import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LabelList
} from 'recharts'

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#38bdf8', '#818cf8', '#f472b6']

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    const d = payload[0].payload
    return (
      <div className="glass-card px-4 py-3 text-xs space-y-1">
        <p className="font-semibold text-slate-200">{d.category}</p>
        <p className="text-red-400">₹{Number(d.total).toLocaleString('en-IN')}</p>
        <p className="text-slate-400">{d.percentage}% of expenses</p>
      </div>
    )
  }
  return null
}

export default function CategoryBreakdown({ data = [] }) {
  if (!data.length) return null

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 20, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
        <XAxis
          dataKey="category"
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis hide />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={56}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={i === 0 ? 1 : 0.6} />
          ))}
          <LabelList
            dataKey="percentage"
            position="top"
            formatter={(v) => `${v}%`}
            style={{ fill: '#94a3b8', fontSize: 10 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
