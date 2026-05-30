import Header from '../components/Header'
import History from '../components/History'
import PaymentModal from '../components/PaymentModal'
import { useState } from 'react'
import './HistoryPage.css'

export default function HistoryPage() {
  const [showPremiumModal, setShowPremiumModal] = useState(false)

  return (
    <div className="app">
      <Header />
      <History />
      
      <nav className="bottom-nav">
        <button 
          className="nav-item"
          onClick={() => window.location.hash = '#/'}
        >
          <span className="nav-icon">🗺️</span>
          <span className="nav-label">Map</span>
        </button>
        <button 
          className="nav-item active"
          onClick={() => {}}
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