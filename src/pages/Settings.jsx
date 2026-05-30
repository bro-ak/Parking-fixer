import { useState } from 'react'
import Header from '../components/Header'
import { useAuth } from '../contexts/AuthContext'
import { useLocation } from '../contexts/LocationContext'
import PaymentModal from '../components/PaymentModal'
import './Settings.css'

export default function Settings() {
  const { user, isPremium, logout, login } = useAuth()
  const { parkingHistory } = useLocation()
  const [showPremiumModal, setShowPremiumModal] = useState(false)
  const [notifications, setNotifications] = useState(
    localStorage.getItem('notifications') !== 'disabled'
  )

  const toggleNotifications = () => {
    const newValue = !notifications
    setNotifications(newValue)
    localStorage.setItem('notifications', newValue ? 'enabled' : 'disabled')
    if (newValue && 'Notification' in window) {
      Notification.requestPermission()
    }
  }

  const exportHistory = () => {
    const data = JSON.parse(localStorage.getItem('parkingHistory') || '[]')
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `parking-history-${new Date().toISOString().split('T')[0]}.json`
    a.click()
  }

  return (
    <div className="app">
      <Header />
      
      <main className="settings-page fade-in">
        <h2>⚙️ Settings</h2>

        {/* Account Section */}
        <div className="settings-section">
          <h3>Account</h3>
          
          {user ? (
            <div className="setting-item">
              <div className="setting-icon">👤</div>
              <div className="setting-info">
                <h4>{user.user_metadata?.full_name || 'Driver'}</h4>
                <p>{user.email}</p>
              </div>
              <span className={`badge ${isPremium ? 'badge-premium' : ''}`}>
                {isPremium ? 'PRO' : 'Free'}
              </span>
            </div>
          ) : (
            <button className="setting-item" onClick={login}>
              <div className="setting-icon">🔑</div>
              <div className="setting-info">
                <h4>Sign In</h4>
                <p>Sync your parking history</p>
              </div>
              <span className="setting-arrow">→</span>
            </button>
          )}
        </div>

        {/* Features Section */}
        <div className="settings-section">
          <h3>Features</h3>
          
          <div className="setting-item" onClick={toggleNotifications}>
            <div className="setting-icon">🔔</div>
            <div className="setting-info">
              <h4>Notifications</h4>
              <p>Parking reminders & alerts</p>
            </div>
            <div className={`toggle ${notifications ? 'on' : ''}`}>
              <div className="toggle-handle"></div>
            </div>
          </div>

          <div className="setting-item" onClick={exportHistory}>
            <div className="setting-icon">📤</div>
            <div className="setting-info">
              <h4>Export History</h4>
              <p>Download your parking data</p>
            </div>
            <span className="setting-arrow">→</span>
          </div>

          {!isPremium && (
            <div className="setting-item" onClick={() => setShowPremiumModal(true)}>
              <div className="setting-icon">👑</div>
              <div className="setting-info">
                <h4>Upgrade to Premium</h4>
                <p>Unlock all features</p>
              </div>
              <span className="setting-arrow">→</span>
            </div>
          )}
        </div>

        {/* About Section */}
        <div className="settings-section">
          <h3>About</h3>
          
          <div className="setting-item">
            <div className="setting-icon">📱</div>
            <div className="setting-info">
              <h4>Version</h4>
              <p>1.0.0 • Built with ❤️</p>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-icon">🌍</div>
            <div className="setting-info">
              <h4>Open Source</h4>
              <p>MIT License • 2024</p>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        {user && (
          <div className="settings-section">
            <h3>Danger Zone</h3>
            
            <button className="setting-item danger" onClick={logout}>
              <div className="setting-icon">🚪</div>
              <div className="setting-info">
                <h4>Sign Out</h4>
                <p>Log out of your account</p>
              </div>
            </button>

            <button 
              className="setting-item danger"
              onClick={() => {
                if (confirm('Clear all local parking data?')) {
                  localStorage.removeItem('parkingHistory')
                  localStorage.removeItem('parkedSpot')
                  alert('Data cleared!')
                }
              }}
            >
              <div className="setting-icon">🗑️</div>
              <div className="setting-info">
                <h4>Clear Local Data</h4>
                <p>Remove all cached parking spots</p>
              </div>
            </button>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <button 
          className="nav-item"
          onClick={() => window.location.hash = '#/'}
        >
          <span className="nav-icon">🗺️</span>
          <span className="nav-label">Map</span>
        </button>
        <button 
          className="nav-item"
          onClick={() => window.location.hash = '#/history'}
        >
          <span className="nav-icon">📍</span>
          <span className="nav-label">History</span>
        </button>
        <button 
          className="nav-item"
          onClick={() => setShowPremiumModal(true)}
        >
          <span className="nav-icon">👑</span>
          <span className="nav-label">Premium</span>
        </button>
        <button 
          className="nav-item active"
          onClick={() => {}}
        >
          <span className="nav-icon">⚙️</span>
          <span className="nav-label">Settings</span>
        </button>
      </nav>

      {showPremiumModal && (
        <PaymentModal onClose={() => setShowPremiumModal(false)} />
      )}
    </div>
  )
}