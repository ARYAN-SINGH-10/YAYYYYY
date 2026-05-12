import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts'

const EMOTION_COLORS = {
  happy:     '#FBBF24',
  neutral:   '#94A3B8',
  angry:     '#EF4444',
  sad:       '#60A5FA',
  surprised: '#FB923C',
  disgusted: '#A3E635',
  fearful:   '#818CF8',
  unknown:   '#475569',
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { name, value } = payload[0]
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-slate-300 text-sm capitalize">{name}</p>
        <p className="text-white text-lg font-bold">{value} visitors</p>
      </div>
    )
  }
  return null
}

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export default function EmotionChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-80 flex flex-col items-center justify-center">
        <span className="text-4xl mb-3">😶</span>
        <p className="text-slate-500">No emotion data available</p>
        <p className="text-slate-600 text-sm mt-1">Data will appear once visitors are tracked</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="mb-4">
        <h3 className="text-white text-lg font-semibold">Emotion Breakdown</h3>
        <p className="text-slate-500 text-sm mt-0.5">Customer sentiment distribution today</p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderCustomLabel}
            innerRadius={60}
            outerRadius={110}
            dataKey="value"
            paddingAngle={3}
          >
            {data.map((entry) => (
              <Cell
                key={`cell-${entry.name}`}
                fill={EMOTION_COLORS[entry.name] || EMOTION_COLORS.unknown}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => (
              <span className="text-slate-400 text-sm capitalize">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
