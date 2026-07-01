import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Search, ArrowUp, ArrowDown } from 'lucide-react'

type FilterKey = 'aqi' | 'heatmap' | 'sensors' | 'risk'

interface CityRank {
  name: string
  aqi: number
  status: string
  trend: 'up' | 'down'
  highlight?: boolean
}

const CITY_RANKINGS: CityRank[] = [
  { name: 'London', aqi: 38, status: 'Good', trend: 'down' },
  { name: 'Paris', aqi: 42, status: 'Good', trend: 'down' },
  { name: 'New York', aqi: 62, status: 'Moderate', trend: 'up' },
  { name: 'Nairobi', aqi: 72, status: 'Moderate', trend: 'up', highlight: true },
  { name: 'Tokyo', aqi: 71, status: 'Moderate', trend: 'down' },
  { name: 'Cairo', aqi: 115, status: 'Unhealthy (Sens.)', trend: 'up' },
  { name: 'New Delhi', aqi: 156, status: 'Unhealthy', trend: 'up' },
  { name: 'Beijing', aqi: 183, status: 'Unhealthy', trend: 'up' },
]

function getAqiColor(aqi: number): string {
  if (aqi <= 50) return '#16a34a'
  if (aqi <= 100) return '#d97706'
  if (aqi <= 150) return '#ea580c'
  return '#dc2626'
}

// SVG-based world map dots: approximate coordinate positions
const MAP_MARKERS = [
  { x: 155, y: 62, aqi: 38 },   // London
  { x: 161, y: 70, aqi: 42 },   // Paris
  { x: 89, y: 68, aqi: 62 },    // New York
  { x: 184, y: 118, aqi: 72 },  // Nairobi
  { x: 268, y: 80, aqi: 71 },   // Tokyo
  { x: 180, y: 88, aqi: 115 },  // Cairo
  { x: 222, y: 92, aqi: 156 },  // New Delhi
  { x: 246, y: 78, aqi: 183 },  // Beijing
]

function useInView(ref: React.RefObject<HTMLElement | null>, threshold = 0.2) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect() } },
      { threshold },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref, threshold])
  return inView
}

export function MapSection() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('aqi')
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)

  const FILTERS: { key: FilterKey; label: string }[] = [
    { key: 'aqi', label: 'AQI Overlay' },
    { key: 'heatmap', label: 'Heatmap' },
    { key: 'sensors', label: 'Sensors' },
    { key: 'risk', label: 'AI Risk' },
  ]

  return (
    <section id="map" ref={ref} className="py-20 md:py-28 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        {/* Search + filters */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8"
        >
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search any city..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 ${
                  activeFilter === f.key
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-[1fr_300px] gap-6">
          {/* Map visualization */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            className="bg-card border border-border rounded-2xl shadow-card overflow-hidden aspect-[16/10] min-h-[320px] relative"
          >
            {/* Background grid */}
            <svg viewBox="0 0 400 200" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
              {/* Ocean fill */}
              <rect width="400" height="200" fill="hsl(var(--card))" />

              {/* Grid lines */}
              {Array.from({ length: 20 }).map((_, i) => (
                <line
                  key={`h-${i}`}
                  x1={0} y1={i * 10} x2={400} y2={i * 10}
                  stroke="hsl(var(--border))" strokeWidth="0.3" opacity="0.5"
                />
              ))}
              {Array.from({ length: 40 }).map((_, i) => (
                <line
                  key={`v-${i}`}
                  x1={i * 10} y1={0} x2={i * 10} y2={200}
                  stroke="hsl(var(--border))" strokeWidth="0.3" opacity="0.5"
                />
              ))}

              {/* Equator line */}
              <line x1={0} y1={110} x2={400} y2={110} stroke="hsl(var(--accent))" strokeWidth="0.6" strokeDasharray="6 3" opacity="0.4" />

              {/* Heatmap blobs (subtle) */}
              {activeFilter === 'heatmap' && (
                <>
                  <circle cx="200" cy="100" r="55" fill="hsl(var(--destructive))" opacity="0.15" />
                  <circle cx="230" cy="85" r="40" fill="hsl(var(--chart-4))" opacity="0.12" />
                  <circle cx="170" cy="75" r="35" fill="hsl(var(--chart-5))" opacity="0.1" />
                </>
              )}

              {/* Sensor dots */}
              {activeFilter === 'sensors' &&
                Array.from({ length: 18 }).map((_, i) => (
                  <circle
                    key={`sensor-${i}`}
                    cx={30 + (i * 20) % 380}
                    cy={40 + Math.floor(i / 6) * 50}
                    r="2"
                    fill="hsl(var(--accent))"
                    opacity="0.7"
                  />
                ))}

              {/* Continent outline (simplified) */}
              <path
                d="M65,60 L75,50 L95,48 L110,52 L120,58 L135,52 L148,55 L155,60 L148,68 L135,72 L120,70 L108,68 L95,72 L80,70 L65,65 Z
                   M155,62 L175,58 L195,60 L210,68 L218,75 L208,82 L190,80 L175,85 L162,82 L155,75 Z
                   M220,70 L240,65 L255,68 L270,72 L278,80 L270,88 L255,85 L240,82 L225,78 Z
                   M85,100 L105,95 L125,98 L140,105 L135,115 L120,118 L105,120 L90,115 Z
                   M100,125 L115,120 L130,125 L145,135 L150,148 L140,155 L120,152 L105,148 L95,140 Z
                   M165,108 L180,105 L195,110 L210,118 L215,130 L205,138 L188,132 L175,125 L165,115 Z"
                fill="hsl(var(--muted))"
                stroke="hsl(var(--border))"
                strokeWidth="0.5"
                opacity="0.6"
              />

              {/* City markers */}
              {MAP_MARKERS.map((marker) => {
                const col = getAqiColor(marker.aqi)
                return (
                  <g key={`${marker.x}-${marker.y}`}>
                    {/* Glow */}
                    <circle cx={marker.x} cy={marker.y} r="5" fill={col} opacity="0.3">
                      <animate attributeName="r" values="5;7;5" dur="2s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.3;0.15;0.3" dur="2s" repeatCount="indefinite" />
                    </circle>
                    {/* Dot */}
                    <circle cx={marker.x} cy={marker.y} r="2.5" fill={col} stroke="hsl(var(--card))" strokeWidth="0.5" />
                  </g>
                )
              })}
            </svg>

            {/* Legend */}
            <div className="absolute bottom-3 left-3 flex items-center gap-2 text-[9px] font-mono">
              {[{ color: '#16a34a', label: '0-50' }, { color: '#d97706', label: '51-100' }, { color: '#ea580c', label: '101-150' }, { color: '#dc2626', label: '151+' }].map((l) => (
                <div key={l.label} className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: l.color }} />
                  <span className="text-muted-foreground">{l.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* City rankings sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="bg-card border border-border rounded-2xl shadow-card p-4"
          >
            <h3 className="font-heading font-semibold text-sm text-foreground mb-4">Live City Rankings</h3>
            <div className="space-y-0.5">
              {CITY_RANKINGS.map((city) => {
                const aqiColor = getAqiColor(city.aqi)
                return (
                  <div
                    key={city.name}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors duration-150 hover:bg-muted/50 ${
                      city.highlight ? 'border-l-2 border-accent bg-muted/30' : ''
                    }`}
                  >
                    <span
                      className="font-mono text-xs font-bold min-w-[2rem]"
                      style={{ color: aqiColor }}
                    >
                      {city.aqi}
                    </span>
                    <span className="text-sm text-foreground font-medium flex-1">{city.name}</span>
                    <span className="text-[10px] text-muted-foreground">{city.status}</span>
                    {city.trend === 'up' ? (
                      <ArrowUp className="h-3 w-3 text-destructive" />
                    ) : (
                      <ArrowDown className="h-3 w-3 text-green-600" />
                    )}
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
