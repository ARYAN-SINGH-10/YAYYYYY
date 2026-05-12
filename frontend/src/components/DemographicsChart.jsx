import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-slate-400 text-sm">{label}</p>
        <p className="text-white text-lg font-bold">{payload[0].value} visitors</p>
      </div>
    )
  }
  return null
}

const EmptyState = ({ label }) => (
  <div className="h-72 flex flex-col items-center justify-center text-slate-500">
    <span className="text-3xl mb-2">📊</span>
    <p className="text-sm">No {label} data available</p>
  </div>
)

const axisStyle = { fill: '#64748B', fontSize: 12 }
const gridStyle = { stroke: '#1E293B' }

export default function DemographicsChart({ ageData, genderData }) {
  const AGE_COLORS  = ['#3B82F6', '#6366F1', '#8B5CF6', '#A78BFA', '#C4B5FD']
  const GENDER_COLORS = ['#3B82F6', '#EC4899', '#94A3B8']

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Age */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="mb-4">
          <h3 className="text-white text-lg font-semibold">Age Distribution</h3>
          <p className="text-slate-500 text-sm mt-0.5">Visitor age group breakdown</p>
        </div>
        {ageData && ageData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={ageData} barSize={36}>
              <CartesianGrid strokeDasharray="3 3" {...gridStyle} vertical={false} />
              <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {ageData.map((_, i) => (
                  <Cell key={i} fill={AGE_COLORS[i % AGE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState label="age" />
        )}
      </div>

      {/* Gender */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="mb-4">
          <h3 className="text-white text-lg font-semibold">Gender Distribution</h3>
          <p className="text-slate-500 text-sm mt-0.5">Male / Female / Unknown split</p>
        </div>
        {genderData && genderData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={genderData} barSize={60}>
              <CartesianGrid strokeDasharray="3 3" {...gridStyle} vertical={false} />
              <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {genderData.map((_, i) => (
                  <Cell key={i} fill={GENDER_COLORS[i % GENDER_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState label="gender" />
        )}
      </div>
    </div>
  )
}
