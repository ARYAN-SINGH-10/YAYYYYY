import { createContext, useContext, useState, useEffect } from 'react'
import { auth } from '../utils/apiClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Check if user is logged in on mount
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      fetchCurrentUser()
    } else {
      setLoading(false)
    }
  }, [])

  const fetchCurrentUser = async () => {
    try {
      const response = await auth.getCurrentUser()
      setUser(response.data.user)
      setError(null)
    } catch (err) {
      console.error('Failed to fetch user:', err)
      localStorage.removeItem('token')
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    setError(null)
    try {
      const response = await auth.login(email, password)
      localStorage.setItem('token', response.data.token)
      setUser(response.data.user)
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.error || 'Login failed'
      setError(message)
      return { success: false, error: message }
    }
  }

  const signup = async (email, password, name) => {
    setError(null)
    try {
      const response = await auth.signup(email, password, name)
      localStorage.setItem('token', response.data.token)
      setUser(response.data.user)
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.error || 'Signup failed'
      setError(message)
      return { success: false, error: message }
    }
  }

  const logout = async () => {
    try {
      await auth.logout()
    } catch (err) {
      console.error('Logout API call failed:', err)
    }
    localStorage.removeItem('token')
    setUser(null)
    setError(null)
  }

  const isAuthenticated = !!user && !!localStorage.getItem('token')

  return (
    <AuthContext.Provider
      value={{ user, loading, error, isAuthenticated, login, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
