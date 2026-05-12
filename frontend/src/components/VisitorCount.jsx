import { useState, useEffect } from 'react'
import { Users } from 'lucide-react'

export default function VisitorCount({ count = 0, isLive = false }) {
  const [displayCount, setDisplayCount] = useState(0)
  const [flash, setFlash] = useState(false)

  // Animate number counting up when count changes
  useEffect(() => {
    if (count === displayCount) return

    const diff = count - displayCount
    const step = Math.ceil(Math.abs(diff) / 20)
    const interval = setInterval(() => {
      setDisplayCount((prev) => {
        const next = prev + (diff > 0 ? step : -step)
        if ((diff > 0 && next >= count) || (diff < 0 && next <= count)) {
          clearInterval(interval)
          return count
        }
        return next
      })
    }, 30)

    return () => clearInterval(interval)
  }, [count])

  // Flash effect on new visitor
  useEffect(() => {
    if (count > 0) {
      setFlash(true)
      const timer = setTimeout(() => setFlash(false), 600)
      return () => clearTimeout(timer)
    }
  }, [count])

  return (
    <div
      className={`relative bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-lg p-6 text-white overflow-hidden transition-all duration-300 ${
        flash ? 'scale-105 shadow-blue-300/50 shadow-2xl' : ''
      }`}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-12 translate-x-12" />
      <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full translate-y-8 -translate-x-8" />

      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="bg-white/20 rounded-xl p-3">
            <Users className="w-6 h-6" />
          </div>
          {isLive && (
            <div className="flex items-center gap-2 bg-green-500/30 px-3 py-1 rounded-full border border-green-400/40">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
              </span>
              <span className="text-xs font-semibold text-green-200">LIVE</span>
            </div>
          )}
        </div>

        <p className="text-blue-200 text-sm font-medium mb-1">Total Visitors Today</p>
        <p className="text-5xl font-bold tracking-tight">{displayCount.toLocaleString()}</p>
      </div>
    </div>
  )
}
