import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function PeakHoursChart({ hourlyData }) {
  if (!hourlyData || hourlyData.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6 h-80 flex items-center justify-center">
        <p className="text-gray-400">No hourly data available</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Visitor Traffic (Hourly)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={hourlyData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="hour"
            label={{ value: 'Hour of Day', position: 'insideBottomRight', offset: -5 }}
          />
          <YAxis 
            label={{ value: 'Visitor Count', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip 
            formatter={(value) => value}
            labelFormatter={(label) => `Hour ${label}:00`}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="count"
            stroke="#10B981"
            strokeWidth={2}
            dot={{ fill: '#10B981' }}
            activeDot={{ r: 6 }}
            name="Visitors"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
