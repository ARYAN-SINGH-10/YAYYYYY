import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { analytics } from '../utils/apiClient'
import { useSocket } from '../hooks/useSocket'
import { useAuth } from '../hooks/useAuth'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import MetricCard from '../components/MetricCard'
import VisitorCount from '../components/VisitorCount'
import EmotionChart from '../components/EmotionChart'
import DemographicsChart from '../components/DemographicsChart'
import PeakHoursChart from '../components/PeakHoursChart'

export default function Dashboard() {
  const navigate = useNavigate()
  const socket = useSocket()
  const { logout } = useAuth()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [liveUpdates, setLiveUpdates] = useState(false)

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [todayRes, peakRes, demographicsRes] = await Promise.all([
        analytics.getToday(),
        analytics.getPeakHours(),
        analytics.getDemographics(),
      ])

      const today = todayRes.data
      const peak = peakRes.data
      const demographics = demographicsRes.data

      const emotionData = Object.entries(today.emotionBreakdown || {})
        .filter(([_, count]) => count > 0)
        .map(([emotion, count]) => ({ name: emotion, value: count }))

      const ageData = Object.entries(today.ageBreakdown || {})
        .filter(([_, count]) => count > 0)
        .map(([age, count]) => ({ name: age, value: count }))

      const genderData = Object.entries(today.genderBreakdown || {})
        .filter(([_, count]) => count > 0)
        .map(([gender, count]) => ({
          name: gender === 'male' ? 'Male' : gender === 'female' ? 'Female' : 'Unknown',
          value: count,
        }))

      const hourlyData = peak.hourly
        ? peak.hourly.map((item) => ({ hour: item.hour, count: item.count }))
        : []

      setDashboardData({
        totalVisitors: today.totalVisitors || 0,
        uniqueVisitors: today.uniqueVisitors || 0,
        peakHour: today.peakHour,
        mostCommonEmotion: getMostCommon(today.emotionBreakdown),
        emotionData,
        ageData,
        genderData,
        hourlyData,
      })
      setLastUpdated(new Date())
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err)
      setError(err.response?.data?.error || 'Failed to load dashboard data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  useEffect(() => {
    if (!socket) return

    const handleVisitor = (data) => {
      setLiveUpdates(true)
      setTimeout(() => setLiveUpdates(false), 3000)
      setDashboardData((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          totalVisitors: (prev.totalVisitors || 0) + 1,
          lastVisitor: data,
        }
      })
      setLastUpdated(new Date())
    }

    socket.on('visitor', handleVisitor)
    socket.on('connect', () => console.log('Socket connected'))
    socket.on('disconnect', () => console.log('Socket disconnected'))

    return () => {
      socket.off('visitor', handleVisitor)
      socket.off('connect')
      socket.off('disconnect')
    }
  }, [socket])

  const getMostCommon = (breakdown) => {
    if (!breakdown) return 'N/A'
    const entries = Object.entries(breakdown).filter(([_, v]) => v > 0)
    if (entries.length === 0) return 'N/A'
    const top = entries.reduce((a, b) => (b[1] > a[1] ? b : a))[0]
    return top.charAt(0).toUpperCase() + top.slice(1)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-slate-950">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header onLogout={handleLogout} />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-500 border-t-transparent mx-auto mb-4" />
              <p className="text-slate-400 text-lg">Loading analytics...</p>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-slate-950 text-white">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onLogout={handleLogout} />
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">

            {/* Page Title + Status Bar */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-white">Analytics Overview</h2>
                <p className="text-slate-400 text-sm mt-1">
                  {lastUpdated
                    ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
                    : 'Fetching latest data...'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {liveUpdates && (
                  <span className="flex items-center gap-2 text-green-400 text-sm font-medium bg-green-500/10 px-3 py-1.5 rounded-full border border-green-500/20">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
                    </span>
                    Live update received
                  </span>
                )}
                <button
                  onClick={fetchDashboardData}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/25"
                >
                  <span className="text-base">↻</span>
                  Refresh
                </button>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-5 py-4 rounded-xl mb-6 flex items-center gap-3">
                <span className="text-lg">⚠️</span>
                {error}
              </div>
            )}

            {/* Top Row: Live Visitor Count + 3 Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
              <VisitorCount
                count={dashboardData?.totalVisitors || 0}
                isLive={!!socket?.connected}
              />
              <MetricCard
                title="Unique Visitors"
                value={(dashboardData?.uniqueVisitors || 0).toLocaleString()}
                icon="🎯"
                color="purple"
              />
              <MetricCard
                title="Top Emotion"
                value={dashboardData?.mostCommonEmotion || 'N/A'}
                icon="😊"
                color="amber"
              />
              <MetricCard
                title="Peak Hour"
                value={
                  dashboardData?.peakHour?.hour != null
                    ? `${dashboardData.peakHour.hour}:00`
                    : 'N/A'
                }
                icon="⚡"
                color="emerald"
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mb-5">
              <EmotionChart data={dashboardData?.emotionData || []} />
              <PeakHoursChart hourlyData={dashboardData?.hourlyData || []} />
            </div>

            <DemographicsChart
              ageData={dashboardData?.ageData || []}
              genderData={dashboardData?.genderData || []}
            />
          </div>
        </main>
      </div>
    </div>
  )
}
