import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, Globe, Plus, Database } from 'lucide-react'
import { Button } from '@blinkdotnew/ui'
import { useAirQuality, type AQIData } from '@/hooks/useAirQuality'
import { useAuth } from '@/hooks/useAuth'
import { useManualData, manualRowToAQI } from '@/hooks/useManualData'
import type { ManualDataRow } from '@/hooks/useManualData'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface GlobalSearchProps {
  onLocationData: (data: AQIData | null) => void
  onAddManual: (cityName: string) => void
  currentCity: string | null
}

// ---------------------------------------------------------------------------
// Shared utility
// ---------------------------------------------------------------------------

function getAqiColor(aqi: number): string {
  if (aqi <= 50) return '#16a34a'
  if (aqi <= 100) return '#d97706'
  if (aqi <= 150) return '#ea580c'
  return '#dc2626'
}

function getAqiLabel(aqi: number): string {
  if (aqi <= 50) return 'Good'
  if (aqi <= 100) return 'Moderate'
  if (aqi <= 150) return 'Unhealthy (Sensitive)'
  return 'Unhealthy'
}

// ---------------------------------------------------------------------------
// Location data card used inside both search results and the pinned display
// ---------------------------------------------------------------------------

function LocationDataCard({
  data,
  source,
  onAddManual,
  highlight,
}: {
  data: AQIData
  source: 'api' | 'manual'
  onAddManual?: (cityName: string) => void
  highlight?: boolean
}) {
  const aqiColor = getAqiColor(data.aqi)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className={`bg-card border rounded-2xl shadow-card p-5 md:p-6 ${
        highlight ? 'border-accent ring-1 ring-accent/20' : 'border-border'
      } hover:shadow-md transition-shadow duration-200`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          <span className="font-heading font-semibold text-sm text-foreground">
            {data.cityName}
            {data.country ? `, ${data.country}` : ''}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
            source === 'api'
              ? 'bg-accent/15 text-accent border border-accent/30'
              : 'bg-chart-4/15 text-chart-4 border border-chart-4/30'
          }`}
        >
          {source === 'api' ? (
            <>
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent" />
              </span>
              Live API
            </>
          ) : (
            <>
              <Database className="h-3 w-3" />
              Manual
            </>
          )}
        </span>
      </div>

      {/* AQI large */}
      <div className="flex items-end gap-3 mb-3">
        <span
          className="font-mono text-5xl md:text-6xl font-bold tracking-tighter leading-none"
          style={{ color: aqiColor }}
        >
          {data.aqi}
        </span>
        <span
          className="font-heading font-semibold text-lg mb-1"
          style={{ color: aqiColor }}
        >
          {getAqiLabel(data.aqi)}
        </span>
      </div>

      {/* Scale bar */}
      <div className="h-2 rounded-full w-full bg-muted overflow-hidden mb-4">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${Math.min((data.aqi / 300) * 100, 100)}%`,
            background: 'linear-gradient(to right, #16a34a, #d97706, #ea580c, #dc2626)',
          }}
        />
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {[
          { label: 'PM2.5', value: `${data.pm25.toFixed(1)} µg` },
          { label: 'PM10', value: `${data.pm10.toFixed(1)} µg` },
          { label: 'NO₂', value: `${data.no2.toFixed(1)} µg` },
          { label: 'O₃', value: `${data.o3.toFixed(1)} µg` },
          { label: 'Temp', value: `${Math.round(data.temperature)}°C` },
          { label: 'Wind', value: `${data.windSpeed} m/s` },
        ].map((m) => (
          <div
            key={m.label}
            className="rounded-xl bg-muted/50 border border-border p-2 text-center"
          >
            <span className="block text-[10px] text-muted-foreground">{m.label}</span>
            <span className="font-mono text-xs font-semibold text-foreground">{m.value}</span>
          </div>
        ))}
      </div>

      {/* Manual entry CTA */}
      {source === 'api' && onAddManual && (
        <button
          onClick={() => onAddManual(data.cityName)}
          className="mt-4 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-dashed border-border text-xs text-muted-foreground hover:text-foreground hover:border-accent/50 hover:bg-muted/50 transition-colors duration-150"
        >
          <Plus className="h-3 w-3" />
          Override with manual data for {data.cityName}
        </button>
      )}
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function GlobalSearch({ onLocationData, onAddManual, currentCity }: GlobalSearchProps) {
  const [query, setQuery] = useState('')
  const [searchCity, setSearchCity] = useState<string | null>(null)
  const [showManualEntries, setShowManualEntries] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const { user } = useAuth()
  const { data: apiData, isLoading: apiLoading, error: apiError } = useAirQuality(searchCity)
  const { listUserEntries } = useManualData(user?.id)
  const [manualEntries, setManualEntries] = useState<ManualDataRow[]>([])

  // Load manual entries when user is signed in
  useEffect(() => {
    if (user?.id && showManualEntries) {
      listUserEntries().then(setManualEntries)
    }
  }, [user?.id, showManualEntries, listUserEntries])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    setSearchCity(trimmed)
    setShowManualEntries(false)
  }

  // When API data arrives, notify parent
  useEffect(() => {
    if (apiData && searchCity) {
      onLocationData(apiData)
    }
  }, [apiData, searchCity, onLocationData])

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  return (
    <section id="search" className="py-16 md:py-20">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-8"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-widest uppercase text-accent mb-2">
            <Globe className="h-3.5 w-3.5" />
            Global Location Search
          </span>
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Search any city worldwide
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
            Get real-time air quality data for any city. Sign in to submit your own environmental readings.
          </p>
        </motion.div>

        {/* Search bar */}
        <motion.form
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
          onSubmit={handleSearch}
          className="relative mb-8"
        >
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter a city name (e.g. Tokyo, Lagos, Mumbai)..."
                aria-label="Search any city worldwide"
                className="w-full h-14 pl-12 pr-4 rounded-2xl border border-border bg-card text-foreground text-base placeholder:text-muted-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 shadow-sm transition-colors duration-200"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={apiLoading}
              className="h-14 px-6 rounded-2xl text-sm font-semibold shadow-card hover:shadow-md transition-all duration-200"
            >
              {apiLoading ? (
                <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
              ) : (
                <>
                  <Search className="h-4 w-4 mr-1.5" />
                  Search
                </>
              )}
            </Button>
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-2 mt-3">
            {['London', 'Beijing', 'Nairobi', 'New Delhi', 'São Paulo', 'Tokyo'].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setQuery(city)
                  setSearchCity(city)
                }}
                className="px-3 py-1.5 rounded-full bg-muted border border-border text-xs text-muted-foreground hover:text-foreground hover:border-accent/30 transition-colors duration-150"
              >
                {city}
              </button>
            ))}
            {user && (
              <button
                type="button"
                onClick={() => setShowManualEntries(!showManualEntries)}
                className={`px-3 py-1.5 rounded-full border text-xs transition-colors duration-150 ${
                  showManualEntries
                    ? 'bg-chart-4/15 border-chart-4/30 text-chart-4'
                    : 'bg-muted border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                <Database className="h-3 w-3 inline mr-1" />
                My Entries
              </button>
            )}
          </div>
        </motion.form>

        {/* Error */}
        {apiError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 mb-6 text-sm text-destructive text-center"
          >
            {apiError}
          </motion.div>
        )}

        {/* Manual entries list */}
        <AnimatePresence>
          {showManualEntries && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="mb-8 overflow-hidden"
            >
              <h3 className="font-heading font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                <Database className="h-4 w-4 text-chart-4" />
                Your Manual Entries ({manualEntries.length})
              </h3>
              {manualEntries.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No manual entries yet. Search a city and click "Override with manual data" to add one.
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {manualEntries.map((entry) => (
                    <LocationDataCard
                      key={entry.id}
                      data={manualRowToAQI(entry)}
                      source="manual"
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* API search result */}
        <AnimatePresence>
          {searchCity && apiData && !showManualEntries && (
            <LocationDataCard
              data={apiData}
              source="api"
              onAddManual={onAddManual}
              highlight
            />
          )}
        </AnimatePresence>

        {/* Empty state when no search yet */}
        {!searchCity && !showManualEntries && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center py-12"
          >
            <Globe className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              Search for any city to see its air quality data, or browse your manual entries.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  )
}
