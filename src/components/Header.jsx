import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useLocation } from '../contexts/LocationContext'
import './Header.css'

export default function Header() {
  const { user, isPremium, login, logout } = useAuth()
  const { parkedSpot } = useLocation()
  const [showMenu, setShowMenu] = useState(false)

  return (
    <header className="header">
      <div className="header-left">
        <div className="logo">
          <span className="logo-icon">P</span>
          <span className="logo-text">Parking Fixer</span>
        </div>
        {isPremium && <span className="premium-badge">PRO</span>}
      </div>

      <div className="header-right">
        {parkedSpot && (
          <div className="parked-indicator" title="Car is parked">
            <span className="parked-dot"></span>
          </div>
        )}
        
        {user ? (
          <div className="user-menu">
            <button className="avatar-btn" onClick={() => setShowMenu(!showMenu)}>
              {user.user_metadata?.avatar_url ? (
                <img src={user.user_metadata.avatar_url} alt="Avatar" className="avatar" />
              ) : (
                <span className="avatar-initials">
                  {user.email?.charAt(0).toUpperCase() || 'U'}
                </span>
              )}
            </button>
            
            {showMenu && (
              <div className="dropdown-menu slide-up">
                <div className="dropdown-header">
                  <p className="user-name">{user.user_metadata?.full_name || 'Driver'}</p>
                  <p className="user-email">{user.email}</p>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item" onClick={logout}>
                  <span>🚪</span> Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="login-btn" onClick={login}>
            Sign In
          </button>
        )}
      </div>
    </header>
  )
}