import { useState, useEffect } from 'react'
import { useLocation } from '../contexts/LocationContext'
import { useAuth } from '../contexts/AuthContext'
import './History.css'

export default function History() {
  const { parkingHistory } = useLocation()
  const { user } = useAuth()
  const [spots, setSpots] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    // Load from localStorage + user history
    const localHistory = JSON.parse(localStorage.getItem('parkingHistory') || '[]')
    setSpots([...localHistory, ...parkingHistory].slice(0, 50))
  }, [parkingHistory])

  const saveToHistory = (spot) => {
    const history = JSON.parse(localStorage.getItem('parkingHistory') || '[]')
    history.unshift(spot)
    localStorage.setItem('parkingHistory', JSON.stringify(history.slice(0, 100)))
  }

  const clearHistory = () => {
    localStorage.removeItem('parkingHistory')
    setSpots([])
  }

  const filteredSpots = filter === 'all' 
    ? spots 
    : spots.filter(s => s.source === filter)

  return (
    <div className="history-page">
      <div className="history-header">
        <h2>📍 Parking History</h2>
        {spots.length > 0 && (
          <button className="clear-btn" onClick={clearHistory}>
            Clear All
          </button>
        )}
      </div>

      <div className="filter-tabs">
        <button 
          className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button 
          className={`filter-tab ${filter === 'saved' ? 'active' : ''}`}
          onClick={() => setFilter('saved')}
        >
          Saved Spots
        </button>
        <button 
          className={`filter-tab ${filter === 'crowdsourced' ? 'active' : ''}`}
          onClick={() => setFilter('crowdsourced')}
        >
          Community
        </button>
      </div>

      {filteredSpots.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📍</span>
          <p>No parking history yet</p>
          <span className="empty-hint">Your saved spots will appear here</span>
        </div>
      ) : (
        <div className="history-list">
          {filteredSpots.map((spot, idx) => (
            <div key={spot.id || idx} className="history-item fade-in">
              <div className="item-icon">
                {spot.source === 'crowdsourced' ? '👥' : '🚗'}
              </div>
              <div className="item-info">
                <h4>{spot.name || spot.area_name || 'Parking Spot'}</h4>
                <p className="item-meta">
                  {spot.timestamp 
                    ? formatDate(spot.timestamp)
                    : spot.created_at
                      ? formatDate(spot.created_at)
                      : 'Recently'}
                </p>
                {spot.lat && spot.lng && (
                  <p className="item-coords">
                    {spot.lat.toFixed(4)}, {spot.lng.toFixed(4)}
                  </p>
                )}
              </div>
              <button 
                className="nav-btn"
                onClick={() => navigateTo(spot)}
                title="Navigate here"
              >
                🧭
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function formatDate(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`
  
  return date.toLocaleDateString()
}

function navigateTo(spot) {
  const { lat, lng } = spot
  if (!lat || !lng) return
  
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
  const mapsUrl = isIOS
    ? `http://maps.apple.com/?daddr=${lat},${lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
  
  window.open(mapsUrl, '_blank')
}