import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'

const TABS = [
  { key: 'pm25', label: 'PM2.5', color: 'hsl(var(--chart-1))' },
  { key: 'pm10', label: 'PM10', color: 'hsl(var(--chart-2))' },
  { key: 'co2', label: 'CO₂', color: 'hsl(var(--chart-3))' },
  { key: 'no2', label: 'NO₂', color: 'hsl(var(--chart-4))' },
  { key: 'o3', label: 'O₃', color: 'hsl(var(--chart-5))' },
  { key: 'aqi', label: 'AQI', color: 'hsl(var(--chart-1))' },
] as const

type TabKey = (typeof TABS)[number]['key']

const CHART_DATA: Record<TabKey, { day: string; value: number }[]> = {
  pm25: [
    { day: 'Mon', value: 28 }, { day: 'Tue', value: 32 }, { day: 'Wed', value: 38 },
    { day: 'Thu', value: 35 }, { day: 'Fri', value: 42 }, { day: 'Sat', value: 24 },
    { day: 'Sun', value: 18 },
  ],
  pm10: [
    { day: 'Mon', value: 42 }, { day: 'Tue', value: 48 }, { day: 'Wed', value: 55 },
    { day: 'Thu', value: 50 }, { day: 'Fri', value: 58 }, { day: 'Sat', value: 36 },
    { day: 'Sun', value: 28 },
  ],
  co2: [
    { day: 'Mon', value: 415 }, { day: 'Tue', value: 422 }, { day: 'Wed', value: 430 },
    { day: 'Thu', value: 425 }, { day: 'Fri', value: 440 }, { day: 'Sat', value: 410 },
    { day: 'Sun', value: 405 },
  ],
  no2: [
    { day: 'Mon', value: 18 }, { day: 'Tue', value: 22 }, { day: 'Wed', value: 26 },
    { day: 'Thu', value: 24 }, { day: 'Fri', value: 28 }, { day: 'Sat', value: 16 },
    { day: 'Sun', value: 12 },
  ],
  o3: [
    { day: 'Mon', value: 38 }, { day: 'Tue', value: 42 }, { day: 'Wed', value: 48 },
    { day: 'Thu', value: 44 }, { day: 'Fri', value: 52 }, { day: 'Sat', value: 35 },
    { day: 'Sun', value: 30 },
  ],
  aqi: [
    { day: 'Mon', value: 62 }, { day: 'Tue', value: 68 }, { day: 'Wed', value: 75 },
    { day: 'Thu', value: 82 }, { day: 'Fri', value: 72 }, { day: 'Sat', value: 58 },
    { day: 'Sun', value: 52 },
  ],
}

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

export function AnalyticsSection() {
  const [activeTab, setActiveTab] = useState<TabKey>('pm25')
  const tab = TABS.find((t) => t.key === activeTab) ?? TABS[0]
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)

  return (
    <section id="analytics" ref={ref} className="py-20 md:py-28 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-12"
        >
          <span className="inline-block text-xs font-medium tracking-widest uppercase text-accent mb-3">
            Analytics Dashboard
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
            Historical Trends
          </h2>
          <p className="mt-3 text-muted-foreground text-base max-w-xl mx-auto">
            Track pollutant patterns over time with 7-day trending data from our sensor network.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
          className="bg-card border border-border rounded-2xl shadow-card p-5 md:p-6"
        >
          {/* Tabs */}
          <div className="flex flex-wrap gap-1.5 mb-6">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium font-mono transition-colors duration-150 ${
                  activeTab === t.key
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Chart */}
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                key={activeTab}
                data={CHART_DATA[activeTab]}
                margin={{ top: 5, right: 5, bottom: 5, left: -20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={tab.color}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: tab.color }}
                  activeDot={{ r: 5, fill: tab.color }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
