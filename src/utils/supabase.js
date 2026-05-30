import { createClient } from '@supabase/supabase-js'

// Replace with your actual Supabase project credentials
// Get these from: https://supabase.com/dashboard → Project Settings → API
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Auth helpers
export const signInWithGoogle = () => {
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin }
  })
}

export const signOut = () => supabase.auth.signOut()

export const getCurrentUser = () => supabase.auth.getUser()

// Database helpers
export const saveParkingSpot = async (userId, location, areaName) => {
  const { data, error } = await supabase
    .from('parking_spots')
    .insert([{
      user_id: userId,
      latitude: location.lat,
      longitude: location.lng,
      area_name: areaName,
      created_at: new Date().toISOString()
    }])
  return { data, error }
}

export const getParkingHistory = async (userId) => {
  const { data, error } = await supabase
    .from('parking_spots')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)
  return { data, error }
}

export const getNearbySpots = async (lat, lng, radiusKm = 5) => {
  // Using PostGIS for proximity search if available, otherwise simple filter
  const { data, error } = await supabase
    .from('parking_spots')
    .select('*')
    .gte('latitude', lat - (radiusKm / 111))
    .lte('latitude', lat + (radiusKm / 111))
    .gte('longitude', lng - (radiusKm / (111 * Math.cos(lat * Math.PI / 180))))
    .lte('longitude', lng + (radiusKm / (111 * Math.cos(lat * Math.PI / 180))))
  return { data, error }
}

export const submitSpotUpdate = async (userId, spotData) => {
  const { data, error } = await supabase
    .from('spot_updates')
    .insert([{
      user_id: userId,
      ...spotData,
      created_at: new Date().toISOString()
    }])
  return { data, error }
}

export const getSpotUpdates = async (lat, lng) => {
  const { data, error } = await supabase
    .from('spot_updates')
    .select('*')
    .gte('created_at', new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()) // last 2 hours
    .order('created_at', { ascending: false })
  return { data, error }
}

export const getPremiumStatus = async (userId) => {
  const { data, error } = await supabase
    .from('premium_users')
    .select('*')
    .eq('user_id', userId)
    .single()
  return { data, error }
}

export const checkPremiumStatus = async (userId) => {
  const { data, error } = await supabase
    .from('premium_users')
    .select('status, expires_at')
    .eq('user_id', userId)
    .single()
  
  if (data && data.status === 'active' && new Date(data.expires_at) > new Date()) {
    return true
  }
  return false
}