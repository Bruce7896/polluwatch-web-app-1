import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'

type TimelineState = 'now' | '6h' | '12h' | '24h' | '7d'

interface SimState {
  aqi: number
  status: string
  skyTop: string
  skyBottom: string
  sunOpacity: number
  smogOpacity: number
  conditions: string[]
  insight: string
}

const TIMELINE_STATES: Record<TimelineState, SimState> = {
  now: {
    aqi: 72, status: 'Moderate',
    skyTop: '#7eb8da', skyBottom: '#c9e4f7',
    sunOpacity: 1, smogOpacity: 0.15,
    conditions: ['PM2.5: 28 µg/m³', 'Wind: 8 km/h NE', 'Humidity: 64%', 'Temp: 24°C'],
    insight: 'Current conditions show moderate air quality typical for this time of day. Fine particulate matter is within seasonal averages.',
  },
  '6h': {
    aqi: 58, status: 'Moderate',
    skyTop: '#8dbcd4', skyBottom: '#d4eaf5',
    sunOpacity: 0.9, smogOpacity: 0.1,
    conditions: ['PM2.5: 22 µg/m³', 'Wind: 12 km/h NW', 'Humidity: 58%', 'Temp: 22°C'],
    insight: 'Wind speeds will increase over the next 6 hours, helping disperse pollutants. AQI expected to improve by 14 points.',
  },
  '12h': {
    aqi: 95, status: 'Moderate',
    skyTop: '#6a8fa8', skyBottom: '#bccfdb',
    sunOpacity: 0.6, smogOpacity: 0.25,
    conditions: ['PM2.5: 42 µg/m³', 'Wind: 5 km/h SE', 'Humidity: 72%', 'Temp: 26°C'],
    insight: 'Evening rush hour and reduced wind speeds will cause pollutant buildup. PM2.5 levels may exceed WHO guidelines.',
  },
  '24h': {
    aqi: 48, status: 'Good',
    skyTop: '#9ecae0', skyBottom: '#e0f0f8',
    sunOpacity: 0.95, smogOpacity: 0.05,
    conditions: ['PM2.5: 16 µg/m³', 'Wind: 15 km/h W', 'Humidity: 55%', 'Temp: 21°C'],
    insight: 'Strong overnight winds and reduced traffic will bring air quality back to good levels. Ideal conditions for outdoor activity tomorrow morning.',
  },
  '7d': {
    aqi: 65, status: 'Moderate',
    skyTop: '#84b4ce', skyBottom: '#cde3f0',
    sunOpacity: 0.8, smogOpacity: 0.15,
    conditions: ['PM2.5: 26 µg/m³', 'Wind: 10 km/h SW', 'Humidity: 60%', 'Temp: 23°C'],
    insight: 'Week-ahead forecast shows a stable pattern with daily fluctuations tied to traffic cycles. Friday shows a possible spike due to an approaching thermal inversion.',
  },
}

const TIMELINE_BUTTONS: { key: TimelineState; label: string }[] = [
  { key: 'now', label: 'Now' },
  { key: '6h', label: '+6h' },
  { key: '12h', label: '+12h' },
  { key: '24h', label: '+24h' },
  { key: '7d', label: '+7d' },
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

export function DigitalTwin() {
  const [timeline, setTimeline] = useState<TimelineState>('now')
  const state = TIMELINE_STATES[timeline]
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)

  return (
    <section ref={ref} className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-widest uppercase text-purple-500 mb-3">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-purple-500" />
            AI Simulation
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
            Environmental Digital Twin
          </h2>
          <p className="mt-3 text-muted-foreground text-base max-w-xl mx-auto">
            Simulate how environmental conditions evolve hour by hour using our physics-informed AI model.
          </p>
        </motion.div>

        {/* Scene + Sidebar */}
        <div className="grid lg:grid-cols-[1fr_300px] gap-6">
          {/* City scene */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            className="bg-card border border-border rounded-2xl shadow-card overflow-hidden aspect-[16/9] min-h-[340px] relative"
          >
            <svg viewBox="0 0 600 300" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
              <defs>
                <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={state.skyTop} />
                  <stop offset="100%" stopColor={state.skyBottom} />
                </linearGradient>
              </defs>

              {/* Sky */}
              <rect width="600" height="230" fill="url(#skyGrad)" />

              {/* Sun */}
              <circle cx="480" cy="55" r="22" fill="#fbbf24" opacity={state.sunOpacity}>
                <animate attributeName="opacity" values={`${state.sunOpacity};${state.sunOpacity - 0.1};${state.sunOpacity}`} dur="3s" repeatCount="indefinite" />
              </circle>

              {/* Clouds */}
              <g opacity={0.6}>
                <ellipse cx="120" cy="45" rx="35" ry="12" fill="#ffffff" opacity="0.8" />
                <ellipse cx="140" cy="40" rx="25" ry="10" fill="#ffffff" opacity="0.7" />
                <ellipse cx="100" cy="42" rx="20" ry="8" fill="#ffffff" opacity="0.6" />
              </g>
              <g opacity={0.5}>
                <ellipse cx="350" cy="35" rx="30" ry="10" fill="#ffffff" opacity="0.7" />
                <ellipse cx="370" cy="30" rx="22" ry="8" fill="#ffffff" opacity="0.6" />
              </g>

              {/* Smog layer */}
              <rect x="0" y="180" width="600" height="50" fill="#9ca3af" opacity={state.smogOpacity} />

              {/* Ground */}
              <rect x="0" y="230" width="600" height="70" fill="hsl(var(--muted))" />

              {/* Road */}
              <rect x="0" y="248" width="600" height="4" fill="hsl(var(--border))" />

              {/* Buildings */}
              <rect x="60" y="170" width="28" height="60" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="0.5" rx="2" />
              <rect x="95" y="150" width="32" height="80" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="0.5" rx="2" />
              <rect x="135" y="180" width="24" height="50" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="0.5" rx="2" />
              <rect x="170" y="140" width="36" height="90" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="0.5" rx="2" />
              <rect x="215" y="165" width="26" height="65" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="0.5" rx="2" />

              {/* Windows */}
              {[70, 78, 86].map((y) => (
                <rect key={`w1-${y}`} x="65" y={y} width="6" height="5" fill="hsl(var(--primary))" opacity="0.3" rx="0.5" />
              ))}
              {[155, 163, 171, 179].map((y) => (
                <rect key={`w2-${y}`} x="100" y={y} width="6" height="5" fill="hsl(var(--accent))" opacity="0.25" rx="0.5" />
              ))}
              {[145, 153, 161, 169, 177].map((y) => (
                <rect key={`w3-${y}`} x="177" y={y} width="6" height="5" fill="hsl(var(--primary))" opacity="0.25" rx="0.5" />
              ))}

              {/* Trees */}
              <circle cx="55" cy="218" r="10" fill="hsl(var(--chart-3))" opacity="0.5" />
              <rect x="53" y="220" width="4" height="10" fill="hsl(var(--muted-foreground))" opacity="0.3" />
              <circle cx="165" cy="222" r="8" fill="hsl(var(--chart-3))" opacity="0.5" />
              <rect x="163" y="224" width="4" height="6" fill="hsl(var(--muted-foreground))" opacity="0.3" />
              <circle cx="290" cy="215" r="9" fill="hsl(var(--chart-3))" opacity="0.45" />
              <rect x="288" y="217" width="4" height="8" fill="hsl(var(--muted-foreground))" opacity="0.3" />
            </svg>

            {/* AQI overlay */}
            <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm border border-border rounded-xl px-4 py-2.5 shadow-sm">
              <div className="text-[10px] text-muted-foreground font-medium">AQI</div>
              <motion.span
                key={timeline}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="font-mono text-2xl font-bold text-foreground"
              >
                {state.aqi}
              </motion.span>
              <div className="text-[9px] text-muted-foreground">{state.status}</div>
            </div>
          </motion.div>

          {/* Right sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="flex flex-col gap-4"
          >
            {/* Timeline slider */}
            <div className="bg-card border border-border rounded-2xl shadow-card p-4">
              <h3 className="font-heading font-semibold text-xs text-foreground mb-3">Timeline</h3>
              <div className="flex flex-col gap-1">
                {TIMELINE_BUTTONS.map((btn) => (
                  <button
                    key={btn.key}
                    onClick={() => setTimeline(btn.key)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                      timeline === btn.key
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Conditions */}
            <motion.div
              key={timeline}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-card border border-border rounded-2xl shadow-card p-4 flex-1"
            >
              <h3 className="font-heading font-semibold text-xs text-foreground mb-3">Conditions</h3>
              <div className="space-y-2">
                {state.conditions.map((c) => (
                  <div key={c} className="text-xs text-muted-foreground flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-muted-foreground shrink-0" />
                    {c}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* AURA insight */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="mt-6 bg-card border border-border rounded-2xl shadow-card p-4 md:p-5"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15">
              <Zap className="h-4 w-4 text-accent" />
            </div>
            <div>
              <span className="font-heading font-semibold text-xs text-foreground">AURA Simulation Insight</span>
              <p className="text-sm text-muted-foreground mt-1">{state.insight}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
