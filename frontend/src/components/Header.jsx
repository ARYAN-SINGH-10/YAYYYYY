import { LogOut, User, Bell } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function Header({ onLogout }) {
  const { user } = useAuth()

  return (
    <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex-shrink-0">
      <div className="flex items-center justify-between">
        {/* Left: Page breadcrumb */}
        <div>
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">
            Retail Customer Analytics
          </p>
          <h1 className="text-white text-lg font-semibold mt-0.5">Dashboard</h1>
        </div>

        {/* Right: User + Logout */}
        <div className="flex items-center gap-3">
          {/* Notification bell placeholder */}
          <button className="relative p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-all">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full" />
          </button>

          {/* User pill */}
          {user && (
            <div className="flex items-center gap-2.5 px-3 py-2 bg-slate-800 rounded-xl border border-slate-700">
              <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="leading-none">
                <p className="text-white text-sm font-medium">{user.name || 'Admin'}</p>
                <p className="text-slate-500 text-xs mt-0.5">{user.role || 'manager'}</p>
              </div>
            </div>
          )}

          {/* Logout */}
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-xl transition-all duration-200 text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}
