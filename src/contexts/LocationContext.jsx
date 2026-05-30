import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const LocationContext = createContext(null)

export const LocationProvider = ({ children }) => {
  const [currentLocation, setCurrentLocation] = useState(null)
  const [parkedSpot, setParkedSpot] = useState(null)
  const [parkingHistory, setParkingHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [parkingTimer, setParkingTimer] = useState(null)
  const [parkingStartTime, setParkingStartTime] = useState(null)

  // Get current GPS location
  const getCurrentLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'))
        return
      }

      setLoading(true)
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
          }
          setCurrentLocation(location)
          setLoading(false)
          resolve(location)
        },
        (err) => {
          setError(err.message)
          setLoading(false)
          reject(err)
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      )
    })
  }, [])

  // Watch position continuously
  useEffect(() => {
    if (!navigator.geolocation) return

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        })
        setError(null)
      },
      (err) => setError(err.message),
      { enableHighAccuracy: true }
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  // Park at current location
  const parkHere = useCallback(async (customName = null) => {
    if (!currentLocation) {
      await getCurrentLocation()
    }

    const spot = {
      ...currentLocation,
      name: customName || await reverseGeocode(currentLocation),
      timestamp: Date.now(),
      id: crypto.randomUUID()
    }

    setParkedSpot(spot)
    setParkingStartTime(Date.now())
    
    // Save to history
    setParkingHistory(prev => [spot, ...prev].slice(0, 50))
    
    // Store in localStorage for persistence
    localStorage.setItem('parkedSpot', JSON.stringify(spot))
    localStorage.setItem('parkingStartTime', Date.now().toString())
    
    return spot
  }, [currentLocation, getCurrentLocation])

  // Clear parked spot
  const clearParkedSpot = useCallback(() => {
    setParkedSpot(null)
    setParkingStartTime(null)
    localStorage.removeItem('parkedSpot')
    localStorage.removeItem('parkingStartTime')
  }, [])

  // Restore parked spot from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('parkedSpot')
    const savedTime = localStorage.getItem('parkingStartTime')
    if (saved) {
      setParkedSpot(JSON.parse(saved))
      setParkingStartTime(parseInt(savedTime) || null)
    }
  }, [])

  // Calculate parking duration
  const getParkingDuration = useCallback(() => {
    if (!parkingStartTime) return null
    const duration = Date.now() - parkingStartTime
    const hours = Math.floor(duration / (1000 * 60 * 60))
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
    return { hours, minutes, total: duration }
  }, [parkingStartTime])

  // Navigate to parked car
  const navigateToCar = useCallback(() => {
    if (!parkedSpot) return null
    const { lat, lng } = parkedSpot
    
    // Try to open in native maps app
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    const mapsUrl = isIOS
      ? `http://maps.apple.com/?daddr=${lat},${lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    
    window.open(mapsUrl, '_blank')
    return mapsUrl
  }, [parkedSpot])

  // Share parked location
  const shareParkingLocation = useCallback(async () => {
    if (!parkedSpot) return null
    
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
        return true
      } catch (e) {
        // Fallback to clipboard
      }
    }
    
    // Copy to clipboard as fallback
    await navigator.clipboard.writeText(shareText)
    return true
  }, [parkedSpot])

  return (
    <LocationContext.Provider value={{
      currentLocation,
      parkedSpot,
      parkingHistory,
      loading,
      error,
      getCurrentLocation,
      parkHere,
      clearParkedSpot,
      getParkingDuration,
      navigateToCar,
      shareParkingLocation,
      parkingStartTime
    }}>
      {children}
    </LocationContext.Provider>
  )
}

// Reverse geocode helper
async function reverseGeocode(location) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${location.lat}&lon=${location.lng}`
    )
    const data = await response.json()
    return data.address?.road || data.address?.neighbourhood || data.address?.suburb || 'Parking Spot'
  } catch {
    return 'Parking Spot'
  }
}

export const useLocation = () => {
  const context = useContext(LocationContext)
  if (!context) throw new Error('useLocation must be used within LocationProvider')
  return context
}