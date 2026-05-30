import { useState } from 'react'
import Header from '../components/Header'
import Map from '../components/Map'
import ParkingTimer from '../components/ParkingTimer'
import { useLocation } from '../contexts/LocationContext'
import { useAuth } from '../contexts/AuthContext'
import PaymentModal from '../components/PaymentModal'
import './Home.css'

export default function Home() {
  const { parkedSpot } = useLocation()
  const { user, isPremium } = useAuth()
  const [showPremiumModal, setShowPremiumModal] = useState(false)
  const [showQuickActions, setShowQuickActions] = useState(false)

  return (
    <div className="app">
      <Header />
      
      <main className="main-content">
        <Map />
        
        {parkedSpot && <ParkingTimer />}
        
        {/* Quick actions FAB */}
        <button 
          className="fab"
          onClick={() => setShowQuickActions(!showQuickActions)}
        >
          {showQuickActions ? '✕' : '⚡'}
        </button>

        {showQuickActions && (
          <div className="quick-actions slide-up">
            <button onClick={() => window.location.hash = '#/history'}>
              📍 History
            </button>
            {!isPremium && (
              <button onClick={() => setShowPremiumModal(true)}>
                👑 Go Premium
              </button>
            )}
            <button onClick={() => window.location.hash = '#/settings'}>
              ⚙️ Settings
            </button>
          </div>
        )}

        {/* Premium upsell banner (for non-premium users) */}
        {!isPremium && user && (
          <div className="premium-banner" onClick={() => setShowPremiumModal(true)}>
            <div className="banner-content">
              <span className="banner-icon">👑</span>
              <div className="banner-text">
                <strong>Unlock Premium</strong>
                <span>Heatmaps, reminders & more</span>
              </div>
            </div>
            <span className="banner-cta">$4.99/mo →</span>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <button 
          className="nav-item active"
          onClick={() => {}}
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
          className="nav-item"
          onClick={() => window.location.hash = '#/settings'}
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