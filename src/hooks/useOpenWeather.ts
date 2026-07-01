import { useQuery } from '@tanstack/react-query'

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AQIData {
  aqi: number
  pm25: number
  pm10: number
  co: number
  no2: number
  so2: number
  o3: number
  temperature: number
  humidity: number
  windSpeed: number
  pressure: number
  cityName: string
  country: string
  lat: number
  lon: number
}

interface GeoResult {
  name: string
  lat: number
  lon: number
  country: string
}

interface AirPollutionComponent {
  /** Concentration in μg/m³ */
  co: number
  no: number
  no2: number
  o3: number
  so2: number
  pm2_5: number
  pm10: number
  nh3: number
}

interface AirPollutionListItem {
  /** Air Quality Index (1 = Good … 5 = Very Poor) */
  main: { aqi: number }
  components: AirPollutionComponent
  dt: number
}

interface WeatherResponse {
  main: {
    temp: number
    humidity: number
    pressure: number
  }
  wind: {
    speed: number
  }
}

// ---------------------------------------------------------------------------
// AQI scale — map the 1-5 OWM index to approximate US AQI breakpoints
// ---------------------------------------------------------------------------

const AQI_SCALE: Record<number, number> = {
  1: 25,   // Good (0-50)
  2: 60,   // Fair (51-100)
  3: 100,  // Moderate (101-150)
  4: 160,  // Poor (151-200)
  5: 250,  // Very Poor (201+)
}

async function fetchAQIData(city: string): Promise<AQIData> {
  // 1. Geocode the city
  const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`
  const geoRes = await fetch(geoUrl)
  if (!geoRes.ok) {
    throw new Error(`Geocoding failed: ${geoRes.status} ${geoRes.statusText}`)
  }
  const geoData: GeoResult[] = await geoRes.json()
  if (!geoData || geoData.length === 0) {
    throw new Error(`City "${city}" not found`)
  }

  const { lat, lon, name, country } = geoData[0]

  // 2. Fetch air pollution + current weather in parallel
  const [pollutionRes, weatherRes] = await Promise.all([
    fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`),
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
  ])

  if (!pollutionRes.ok) {
    throw new Error(`Air pollution API failed: ${pollutionRes.status}`)
  }
  if (!weatherRes.ok) {
    throw new Error(`Weather API failed: ${weatherRes.status}`)
  }

  const pollutionData: { list: AirPollutionListItem[] } = await pollutionRes.json()
  const weatherData: WeatherResponse = await weatherRes.json()

  const latest = pollutionData.list[0]
  if (!latest) {
    throw new Error('No air pollution data available')
  }

  return {
    aqi: AQI_SCALE[latest.main.aqi] ?? 25,
    pm25: latest.components.pm2_5,
    pm10: latest.components.pm10,
    co: latest.components.co,
    no2: latest.components.no2,
    so2: latest.components.so2,
    o3: latest.components.o3,
    temperature: weatherData.main.temp,
    humidity: weatherData.main.humidity,
    windSpeed: weatherData.wind.speed,
    pressure: weatherData.main.pressure,
    cityName: name,
    country,
    lat,
    lon,
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAirQuality(city: string | null): {
  data: AQIData | null
  isLoading: boolean
  error: string | null
} {
  const queryKey = ['air-quality', city ?? 'nairobi']

  const { data, isLoading, error } = useQuery<AQIData>({
    queryKey,
    queryFn: () => fetchAQIData(city ?? 'Nairobi'),
    enabled: !!API_KEY,       // don't fire when the API key is missing
    staleTime: 5 * 60 * 1000, // 5 minutes — OpenWeather free-tier typical cache
    retry: 1,
    refetchOnWindowFocus: false,
  })

  return {
    data: data ?? null,
    isLoading,
    error: error ? (error instanceof Error ? error.message : 'Failed to fetch air quality data') : null,
  }
}
