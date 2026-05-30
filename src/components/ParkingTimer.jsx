import { useState, useEffect } from 'react'
import { useLocation } from '../contexts/LocationContext'
import { useAuth } from '../contexts/AuthContext'
import './ParkingTimer.css'

export default function ParkingTimer() {
  const { parkedSpot, getParkingDuration, clearParkedSpot, navigateToCar, shareParkingLocation } = useLocation()
  const { user, isPremium } = useAuth()
  const [duration, setDuration] = useState({ hours: 0, minutes: 0, total: 0 })
  const [reminderSet, setReminderSet] = useState(false)
  const [showShare, setShowShare] = useState(false)

  useEffect(() => {
    if (!parkedSpot) return

    const updateDuration = () => {
      const d = getParkingDuration()
      if (d) setDuration(d)
    }

    updateDuration()
    const interval = setInterval(updateDuration, 60000)
    return () => clearInterval(interval)
  }, [parkedSpot, getParkingDuration])

  useEffect(() => {
    const saved = localStorage.getItem('parkingReminder')
    if (saved) {
      const data = JSON.parse(saved)
      if (data.timeoutId) {
        setReminderSet(true)
      }
    }
  }, [])

  if (!parkedSpot) return null

  const formatTime = (n) => String(n).padStart(2, '0')

  const handleSetReminder = () => {
    if (!('Notification' in window)) {
      alert('Notifications not supported in this browser')
      return
    }

    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        const reminderTime = Date.now() + (2 * 60 * 60 * 1000)
        const timeoutId = setTimeout(() => {
          new Notification('🚗 Parking Reminder', {
            body: `You've been parked at ${parkedSpot.name} for 2 hours!`,
            icon: '/favicon.svg'
          })
        }, reminderTime - Date.now())

        localStorage.setItem('parkingReminder', JSON.stringify({
          timeoutId,
          time: reminderTime,
          location: parkedSpot
        }))

        setReminderSet(true)
      }
    })
  }

  const cancelReminder = () => {
    const saved = JSON.parse(localStorage.getItem('parkingReminder') || '{}')
    if (saved.timeoutId) clearTimeout(saved.timeoutId)
    localStorage.removeItem('parkingReminder')
    setReminderSet(false)
  }

  const handleNavigate = () => {
    if (!parkedSpot) return
    const { lat, lng } = parkedSpot
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    const mapsUrl = isIOS
      ? `http://maps.apple.com/?daddr=${lat},${lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    window.open(mapsUrl, '_blank')
  }

  const handleShare = async () => {
    if (!parkedSpot) return
    
    const { lat, lng, name } = parkedSpot
    const mapsLink = `https://www.google.com/maps?q=${lat},${lng}`
    const shareText = `🚗 I parked at: ${name || 'My Car'}\n📍 ${mapsLink}\n⏰ ${new Date().toLocaleTimeString()}`
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Parking Spot',
          text: shareText,
          url: mapsLink
        })
        return
      } catch (e) {
        // Fallback
      }
    }
    
    await navigator.clipboard.writeText(shareText)
  }

  return (
    <div className="parking-timer">
      <div className="timer-header">
        <div className="timer-icon">🚗</div>
        <div className="timer-info">
          <h3>Car Parked</h3>
          <p className="parked-location">{parkedSpot.name}</p>
        </div>
      </div>

      <div className="timer-display">
        <div className="time-unit">
          <span className="time-value">{formatTime(duration.hours)}</span>
          <span className="time-label">HRS</span>
        </div>
        <span className="time-separator">:</span>
        <div className="time-unit">
          <span className="time-value">{formatTime(duration.minutes)}</span>
          <span className="time-label">MIN</span>
        </div>
      </div>

      <div className="timer-actions">
        <button className="timer-btn primary" onClick={handleNavigate}>
          <span>🧭</span> Find Car
        </button>
        
        <button className="timer-btn" onClick={() => setShowShare(!showShare)}>
          <span>📤</span>
        </button>
      </div>

      {showShare && (
        <div className="share-panel fade-in">
          <p>Share your parking location:</p>
          <button className="share-btn" onClick={handleShare}>
            Copy Link & Location
          </button>
        </div>
      )}

      {isPremium ? (
        reminderSet ? (
          <button className="reminder-btn cancel" onClick={cancelReminder}>
            ⏰ Reminder Set (2h) — Cancel
          </button>
        ) : (
          <button className="reminder-btn" onClick={handleSetReminder}>
            ⏰ Set 2-Hour Reminder
          </button>
        )
      ) : (
        <div className="reminder-locked">
          <span>🔒</span>
          <span>Set Reminders with Premium</span>
          <button onClick={() => document.querySelector('.premium-banner')?.click()}>
            Upgrade
          </button>
        </div>
      )}

      <button className="clear-spot" onClick={clearParkedSpot}>
        Clear Parking Spot
      </button>
    </div>
  )
}