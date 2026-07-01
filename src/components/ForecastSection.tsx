import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'
import { Zap } from 'lucide-react'

const TIMEFRAMES = ['6H', '24H', '7D'] as const
type Timeframe = (typeof TIMEFRAMES)[number]

const DATA: Record<Timeframe, { time: string; aqi: number }[]> = {
  '6H': [
    { time: 'Now', aqi: 72 }, { time: '+1h', aqi: 68 }, { time: '+2h', aqi: 64 },
    { time: '+3h', aqi: 59 }, { time: '+4h', aqi: 55 }, { time: '+5h', aqi: 52 },
    { time: '+6h', aqi: 48 },
  ],
  '24H': [
    { time: '00:00', aqi: 58 }, { time: '04:00', aqi: 52 }, { time: '08:00', aqi: 78 },
    { time: '12:00', aqi: 85 }, { time: '16:00', aqi: 72 }, { time: '20:00', aqi: 64 },
    { time: '24:00', aqi: 55 },
  ],
  '7D': [
    { time: 'Mon', aqi: 62 }, { time: 'Tue', aqi: 68 }, { time: 'Wed', aqi: 75 },
    { time: 'Thu', aqi: 82 }, { time: 'Fri', aqi: 72 }, { time: 'Sat', aqi: 58 },
    { time: 'Sun', aqi: 52 },
  ],
}

const PEAK_TIMES = [
  { time: '07:30 AM', aqi: 82, label: 'Morning Rush' },
  { time: '01:00 PM', aqi: 55, label: 'Midday Low' },
  { time: '06:00 PM', aqi: 78, label: 'Evening Peak' },
  { time: '11:00 PM', aqi: 42, label: 'Night Clear' },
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

function ConfidenceRing({ pct, inView }: { pct: number; inView: boolean }) {
  const radius = 48
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (pct / 100) * circumference

  return (
    <div className="flex flex-col items-center">
      <svg width="120" height="120" viewBox="0 0 120 120" className="-rotate-90">
        <defs>
          <linearGradient id="confidenceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="100%" stopColor="hsl(var(--accent))" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
        <motion.circle
          cx="60" cy="60" r={radius}
          fill="none"
          stroke="url(#confidenceGrad)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={inView ? { strokeDashoffset: offset } : { strokeDashoffset: circumference }}
          transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1], delay: 0.3 }}
        />
      </svg>
      <span className="font-mono text-2xl font-bold text-foreground -mt-14">{pct}%</span>
      <span className="text-xs text-muted-foreground mt-1">Confidence</span>
    </div>
  )
}

export function ForecastSection() {
  const [timeframe, setTimeframe] = useState<Timeframe>('24H')
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)

  return (
    <section ref={ref} className="py-20 md:py-28 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-12"
        >
          <span className="inline-block text-xs font-medium tracking-widest uppercase text-accent mb-3">
            AI Prediction Engine
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
            AI Forecast Center
          </h2>
          <p className="mt-3 text-muted-foreground text-base max-w-xl mx-auto">
            Machine learning models trained on 10 years of atmospheric data predict AQI with industry-leading accuracy.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6 md:gap-8">
          {/* Left: Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            className="bg-card border border-border rounded-2xl shadow-card p-5 md:p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-semibold text-sm text-foreground">AQI Forecast</h3>
              <div className="flex gap-1">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium font-mono transition-colors duration-150 ${
                      timeframe === tf
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={DATA[timeframe]} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                  <Line
                    type="monotone"
                    dataKey="aqi"
                    stroke="hsl(var(--chart-1))"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: 'hsl(var(--chart-1))' }}
                    activeDot={{ r: 5, fill: 'hsl(var(--chart-1))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Right: Confidence + Peaks */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="flex flex-col gap-6"
          >
            {/* Confidence ring card */}
            <div className="bg-card border border-border rounded-2xl shadow-card p-5 md:p-6 flex flex-col items-center">
              <h3 className="font-heading font-semibold text-sm text-foreground mb-2">Prediction Confidence</h3>
              <ConfidenceRing pct={85} inView={inView} />
              <p className="text-xs text-muted-foreground text-center mt-2 max-w-[200px]">
                Based on ensemble of 7 ML models trained on 10 years of atmospheric data
              </p>
            </div>

            {/* Peak times card */}
            <div className="bg-card border border-border rounded-2xl shadow-card p-5 md:p-6 flex-1">
              <h3 className="font-heading font-semibold text-sm text-foreground mb-3">Predicted Peak Times</h3>
              <div className="space-y-2.5">
                {PEAK_TIMES.map((peak) => (
                  <div
                    key={peak.time}
                    className="flex items-center justify-between py-1.5 border-b border-border last:border-0"
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-foreground">{peak.time}</span>
                      <span className="text-[10px] text-muted-foreground ml-2">{peak.label}</span>
                    </div>
                    <span
                      className="font-mono text-sm font-bold"
                      style={{
                        color: peak.aqi <= 50 ? '#16a34a' : peak.aqi <= 100 ? '#d97706' : '#ea580c',
                      }}
                    >
                      {peak.aqi} AQI
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* AI insight box */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="mt-6 bg-card border border-border rounded-2xl shadow-card p-4 md:p-5"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15">
              <Zap className="h-4 w-4 text-accent" />
            </div>
            <div>
              <span className="font-heading font-semibold text-xs text-foreground">AURA AI Insight</span>
              <p className="text-sm text-muted-foreground mt-1">
                Based on wind patterns and industrial activity forecasts, air quality is expected to improve by 15% over the next 6 hours. The evening peak remains a concern — consider scheduling outdoor activities before 5 PM.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
