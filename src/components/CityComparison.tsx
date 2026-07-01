import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, TrendingUp } from 'lucide-react'

interface CityCard {
  name: string
  country: string
  flag: string
  aqi: number
  status: string
  statusColor: string
  pm25: number
  no2: number
  co2: number
  prediction: string
  highlight?: boolean
}

const CITIES: CityCard[] = [
  {
    name: 'London', country: 'United Kingdom', flag: '🇬🇧',
    aqi: 38, status: 'Good', statusColor: '#16a34a',
    pm25: 9.2, no2: 22, co2: 405,
    prediction: 'Improving to 34 by tomorrow',
  },
  {
    name: 'Nairobi', country: 'Kenya', flag: '🇰🇪',
    aqi: 72, status: 'Moderate', statusColor: '#d97706',
    pm25: 28.5, no2: 35, co2: 420,
    prediction: 'Stable at 68-74 over next 48h',
    highlight: true,
  },
  {
    name: 'Beijing', country: 'China', flag: '🇨🇳',
    aqi: 183, status: 'Unhealthy', statusColor: '#dc2626',
    pm25: 124, no2: 68, co2: 490,
    prediction: 'Worsening to 195 by evening',
  },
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

function MetricBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100)
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono text-foreground font-medium">{value}</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

export function CityComparison() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)

  return (
    <section id="compare" ref={ref} className="py-20 md:py-28 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-12"
        >
          <span className="inline-block text-xs font-medium tracking-widest uppercase text-accent mb-3">
            Smart Location Comparison
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
            Compare Cities Globally
          </h2>
          <p className="mt-3 text-muted-foreground text-base max-w-xl mx-auto">
            See how air quality stacks up across major cities and find the healthiest environments.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {CITIES.map((city, i) => (
            <motion.div
              key={city.name}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: i * 0.1, ease: [0.4, 0, 0.2, 1] }}
              className={`bg-card border rounded-2xl shadow-card p-5 md:p-6 hover:shadow-md hover:scale-[1.01] transition-all duration-200 ${
                city.highlight ? 'border-accent ring-1 ring-accent/20' : 'border-border'
              }`}
            >
              {/* City header */}
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">{city.flag}</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-heading font-semibold text-sm text-foreground">{city.name}</span>
                    {city.highlight && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium bg-accent/15 text-accent">
                        <MapPin className="h-2.5 w-2.5" /> Your Location
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">{city.country}</span>
                </div>
              </div>

              {/* AQI display */}
              <div className="flex items-end gap-2 mb-4">
                <span
                  className="font-mono text-4xl font-bold tracking-tighter leading-none"
                  style={{ color: city.statusColor }}
                >
                  {city.aqi}
                </span>
                <span
                  className="font-heading text-sm font-semibold pb-0.5"
                  style={{ color: city.statusColor }}
                >
                  {city.status}
                </span>
              </div>

              {/* Metric bars */}
              <div className="space-y-2.5 mb-4">
                <MetricBar label="PM2.5" value={city.pm25} max={150} color={city.statusColor} />
                <MetricBar label="NO₂" value={city.no2} max={100} color={city.statusColor} />
                <MetricBar label="CO₂" value={city.co2} max={600} color={city.statusColor} />
              </div>

              {/* AI prediction */}
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <TrendingUp className="h-3 w-3" />
                <span>{city.prediction}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* AURA recommendation banner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="bg-primary/5 border border-primary/20 rounded-2xl shadow-card p-5 md:p-6"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15">
              <MapPin className="h-4 w-4 text-primary" />
            </div>
            <div>
              <span className="font-heading font-semibold text-xs text-foreground">AURA Recommendation</span>
              <p className="text-sm text-muted-foreground mt-1">
                Nairobi's air quality is 53% better than Beijing and only slightly worse than London. For sensitive groups,
                outdoor activity in Nairobi is safe during midday hours (10 AM - 3 PM) when dispersion is highest. Beijing
                residents should limit outdoor exposure and use air purifiers indoors.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
