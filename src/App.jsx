import { useState, useEffect } from 'react'
import { AuthProvider } from './contexts/AuthContext'
import { LocationProvider } from './contexts/LocationContext'
import Home from './pages/Home'
import HistoryPage from './pages/HistoryPage'
import Settings from './pages/Settings'
import './styles/global.css'

function App() {
  const [route, setRoute] = useState('/')

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1)
      setRoute(hash || '/')
    }
    
    handleHashChange()
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const renderRoute = () => {
    const r = route.toLowerCase()
    if (r === '/history' || r === 'history') return <HistoryPage />
    if (r === '/settings' || r === 'settings') return <Settings />
    return <Home />
  }

  return (
    <AuthProvider>
      <LocationProvider>
        {renderRoute()}
      </LocationProvider>
    </AuthProvider>
  )
}

export default App