const colorMap = {
  blue: {
    bg: 'from-blue-600/20 to-blue-700/10',
    border: 'border-blue-500/20',
    icon: 'bg-blue-500/20 text-blue-400',
    value: 'text-blue-100',
  },
  purple: {
    bg: 'from-purple-600/20 to-purple-700/10',
    border: 'border-purple-500/20',
    icon: 'bg-purple-500/20 text-purple-400',
    value: 'text-purple-100',
  },
  amber: {
    bg: 'from-amber-600/20 to-amber-700/10',
    border: 'border-amber-500/20',
    icon: 'bg-amber-500/20 text-amber-400',
    value: 'text-amber-100',
  },
  emerald: {
    bg: 'from-emerald-600/20 to-emerald-700/10',
    border: 'border-emerald-500/20',
    icon: 'bg-emerald-500/20 text-emerald-400',
    value: 'text-emerald-100',
  },
}

export default function MetricCard({ title, value, icon, color = 'blue' }) {
  const c = colorMap[color] || colorMap.blue

  return (
    <div
      className={`relative bg-gradient-to-br ${c.bg} border ${c.border} rounded-2xl p-6 hover:scale-[1.02] transition-all duration-300 hover:shadow-lg overflow-hidden`}
    >
      {/* Subtle background glow */}
      <div className="absolute inset-0 bg-slate-800/40 rounded-2xl" />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <p className="text-slate-400 text-sm font-medium">{title}</p>
          <div className={`text-2xl rounded-xl p-2 ${c.icon}`}>{icon}</div>
        </div>
        <p className={`text-3xl font-bold ${c.value} tracking-tight`}>{value}</p>
      </div>
    </div>
  )
}
