import { useEffect, useState, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet'
import L from 'leaflet'
import { useLocation } from '../contexts/LocationContext'
import { useAuth } from '../contexts/AuthContext'
import { getNearbySpots, getSpotUpdates, submitSpotUpdate, getParkingHistory } from '../utils/supabase'
import './Map.css'

// Fix default marker icon issue with Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Custom icons
const userIcon = L.divIcon({
  className: 'user-marker',
  html: '<div class="user-marker-inner"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
})

const parkedCarIcon = L.divIcon({
  className: 'parked-car-marker',
  html: '<div class="parked-car-marker-inner"><span>🚗</span></div>',
  iconSize: [40, 40],
  iconAnchor: [20, 40]
})

const spotAvailableIcon = L.divIcon({
  className: 'spot-marker',
  html: '<div class="spot-marker-inner available"><span>✓</span></div>',
  iconSize: [30, 30],
  iconAnchor: [15, 30]
})

const spotCrowdedIcon = L.divIcon({
  className: 'spot-marker',
  html: '<div class="spot-marker-inner crowded"><span>✗</span></div>',
  iconSize: [30, 30],
  iconAnchor: [15, 30]
})

// Map center updater component
function MapCenterUpdater({ location }) {
  const map = useMap()
  useEffect(() => {
    if (location) {
      map.setView([location.lat, location.lng], 16)
    }
  }, [location, map])
  return null
}

// Heatmap overlay component (simplified)
function HeatmapOverlay({ spots }) {
  const map = useMap()
  
  useEffect(() => {
    if (!spots || spots.length === 0) return
    
    const circles = spots.slice(0, 20).map(spot => {
      return L.circle([spot.latitude || spot.lat, spot.longitude || spot.lng], {
        radius: 100,
        color: 'transparent',
        fillColor: '#e94560',
        fillOpacity: 0.3
      })
    })
    
    const layer = L.layerGroup(circles)
    map.addLayer(layer)
    
    return () => {
      map.removeLayer(layer)
    }
  }, [spots, map])
  
  return null
}

export default function Map() {
  const { currentLocation, parkedSpot, getCurrentLocation, parkHere } = useLocation()
  const { user, isPremium } = useAuth()
  const [nearbySpots, setNearbySpots] = useState([])
  const [spotUpdates, setSpotUpdates] = useState([])
  const [historySpots, setHistorySpots] = useState([])
  const [userSpots, setUserSpots] = useState([])
  const [showReportPanel, setShowReportPanel] = useState(false)
  const mapRef = useRef(null)

  // Load nearby spots and updates
  useEffect(() => {
    const loadSpots = async () => {
      if (!currentLocation) {
        try {
          await getCurrentLocation()
        } catch (e) {
          console.log('Location not available')
        }
        return
      }
      
      try {
        const { data: updates } = await getSpotUpdates(currentLocation.lat, currentLocation.lng)
        if (updates) setSpotUpdates(updates)
        
        const { data: history } = await getNearbySpots(currentLocation.lat, currentLocation.lng, 2)
        if (history) setHistorySpots(history)
        
        if (user) {
          const { data: userHistory } = await getParkingHistory(user.id)
          if (userHistory) setUserSpots(userHistory)
        }
      } catch (e) {
        console.log('Supabase not configured yet')
      }
    }
    
    loadSpots()
    const interval = setInterval(loadSpots, 30000)
    return () => clearInterval(interval)
  }, [currentLocation, user, getCurrentLocation])

  const handleParkHere = async () => {
    if (!currentLocation) return
    await parkHere()
  }

  const handleSpotReport = async (type) => {
    if (!currentLocation) return
    try {
      await submitSpotUpdate(user?.id, {
        latitude: currentLocation.lat,
        longitude: currentLocation.lng,
        type
      })
    } catch (e) {
      console.log('Supabase not configured')
    }
    setShowReportPanel(false)
    const { data: updates } = await getSpotUpdates(currentLocation.lat, currentLocation.lng).catch(() => ({ data: null }))
    if (updates) setSpotUpdates(updates)
  }

  const navigateToCar = () => {
    if (!parkedSpot) return
    const { lat, lng } = parkedSpot
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    const mapsUrl = isIOS
      ? `http://maps.apple.com/?daddr=${lat},${lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    window.open(mapsUrl, '_blank')
  }

  const getMapCenter = () => {
    if (currentLocation) return [currentLocation.lat, currentLocation.lng]
    if (parkedSpot) return [parkedSpot.lat, parkedSpot.lng]
    return [40.7128, -74.0060]
  }

  const allSpots = [
    ...spotUpdates.map(u => ({ ...u, source: 'crowdsourced' })),
    ...historySpots.map(h => ({ ...h, source: 'history' }))
  ]

  return (
    <div className="map-container">
      <MapContainer
        center={getMapCenter()}
        zoom={16}
        className="leaflet-map"
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapCenterUpdater location={currentLocation || parkedSpot} />
        
        {currentLocation && (
          <Marker position={[currentLocation.lat, currentLocation.lng]} icon={userIcon}>
            <Popup>
              <div className="popup-content">
                <strong>📍 You are here</strong>
                <p className="accuracy">Accuracy: ±{Math.round(currentLocation.accuracy)}m</p>
              </div>
            </Popup>
          </Marker>
        )}
        
        {parkedSpot && (
          <Marker position={[parkedSpot.lat, parkedSpot.lng]} icon={parkedCarIcon}>
            <Popup>
              <div className="popup-content">
                <strong>🚗 Your car is parked here</strong>
                <p>{parkedSpot.name}</p>
                {parkedSpot.timestamp && (
                  <p className="park-time">
                    Since {new Date(parkedSpot.timestamp).toLocaleTimeString()}
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        )}
        
        {allSpots.map((spot, idx) => (
          <Marker
            key={`${spot.source || 'spot'}-${idx}`}
            position={[spot.latitude || spot.lat, spot.longitude || spot.lng]}
            icon={spot.type === 'available' || spot.type === 'cleared' ? spotAvailableIcon : spotCrowdedIcon}
          >
            <Popup>
              <div className="popup-content">
                <strong>
                  {spot.type === 'available' ? '✓ Spot Available' : 
                   spot.type === 'cleared' ? '↻ Spot Cleared' : '✗ Area Full'}
                </strong>
                <p>{timeAgo(spot.created_at)}</p>
              </div>
            </Popup>
          </Marker>
        ))}
        
        {isPremium && historySpots.length > 5 && (
          <HeatmapOverlay spots={historySpots} />
        )}
      </MapContainer>

      <div className="map-actions">
        <button
          className="action-btn report-btn"
          onClick={() => setShowReportPanel(!showReportPanel)}
          title="Report spot status"
        >
          📢
        </button>
        
        {!parkedSpot ? (
          <button
            className="action-btn park-btn"
            onClick={handleParkHere}
            title="Park here"
          >
            🅿️
          </button>
        ) : (
          <button
            className="action-btn navigate-btn"
            onClick={navigateToCar}
            title="Navigate to car"
          >
            🧭
          </button>
        )}
      </div>

      {showReportPanel && (
        <div className="report-panel slide-up">
          <h3>Report Spot Status</h3>
          <p className="report-hint">Help other drivers find parking!</p>
          
          <div className="report-buttons">
            <button className="report-option available" onClick={() => handleSpotReport('available')}>
              <span>✓</span>
              <span>Spot Opened</span>
            </button>
            <button className="report-option full" onClick={() => handleSpotReport('full')}>
              <span>✗</span>
              <span>Area Full</span>
            </button>
            <button className="report-option cleared" onClick={() => handleSpotReport('cleared')}>
              <span>↻</span>
              <span>Spot Cleared</span>
            </button>
          </div>
          
          <button className="close-panel" onClick={() => setShowReportPanel(false)}>
            Cancel
          </button>
        </div>
      )}
    </div>
  )
}

function timeAgo(dateString) {
  if (!dateString) return 'Recently'
  const seconds = Math.floor((new Date() - new Date(dateString)) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ago`
}