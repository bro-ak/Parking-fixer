import { createContext, useContext, useState, useEffect } from 'react'
import { supabase, getCurrentUser, signInWithGoogle, signOut } from '../utils/supabase'
import { checkPremiumStatus } from '../utils/supabase'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isPremium, setIsPremium] = useState(false)

  useEffect(() => {
    // Check current session
    const checkUser = async () => {
      const { data: { user } } = await getCurrentUser()
      if (user) {
        setUser(user)
        const premium = await checkPremiumStatus(user.id)
        setIsPremium(premium)
      }
      setLoading(false)
    }
    
    checkUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user)
        const premium = await checkPremiumStatus(session.user.id)
        setIsPremium(premium)
      } else {
        setUser(null)
        setIsPremium(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const login = async () => {
    try {
      await signInWithGoogle()
    } catch (error) {
      console.error('Login error:', error)
    }
  }

  const logout = async () => {
    await signOut()
    setUser(null)
    setIsPremium(false)
  }

  const refreshPremiumStatus = async () => {
    if (user) {
      const premium = await checkPremiumStatus(user.id)
      setIsPremium(premium)
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isPremium,
      login,
      logout,
      refreshPremiumStatus
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}