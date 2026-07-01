import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

interface Sensor {
  name: string
  unit: string
  value: number
  max: number
  color: string
  dotColor: string
}

const SENSORS: Sensor[] = [
  { name: 'PM2.5', unit: 'µg/m³', value: 12.4, max: 75, color: 'bg-chart-1', dotColor: 'bg-chart-1' },
  { name: 'PM10', unit: 'µg/m³', value: 28.7, max: 150, color: 'bg-chart-1', dotColor: 'bg-chart-1' },
  { name: 'CO₂', unit: 'ppm', value: 415, max: 1000, color: 'bg-chart-2', dotColor: 'bg-chart-2' },
  { name: 'NO₂', unit: 'µg/m³', value: 18.2, max: 200, color: 'bg-chart-4', dotColor: 'bg-chart-4' },
  { name: 'SO₂', unit: 'µg/m³', value: 5.8, max: 350, color: 'bg-chart-5', dotColor: 'bg-chart-5' },
  { name: 'O₃', unit: 'µg/m³', value: 45.3, max: 180, color: 'bg-chart-3', dotColor: 'bg-chart-3' },
  { name: 'Temperature', unit: '°C', value: 23.5, max: 50, color: 'bg-chart-4', dotColor: 'bg-chart-4' },
  { name: 'Humidity', unit: '%', value: 64, max: 100, color: 'bg-chart-2', dotColor: 'bg-chart-2' },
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

function SensorCard({ sensor, index, inView }: { sensor: Sensor; index: number; inView: boolean }) {
  const pct = Math.min((sensor.value / sensor.max) * 100, 100)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.4, 0, 0.2, 1] }}
      className="bg-card border border-border rounded-xl shadow-card p-4 md:p-5 hover:shadow-md hover:scale-[1.01] transition-all duration-200"
    >
      <div className="flex items-center gap-2.5 mb-3">
        <span className={`h-2.5 w-2.5 rounded-full ${sensor.dotColor} shrink-0`} />
        <span className="font-heading font-semibold text-sm text-foreground">{sensor.name}</span>
        <span className="ml-auto font-mono font-bold text-sm text-foreground">
          {sensor.value}
          <span className="text-muted-foreground font-normal text-[10px] ml-0.5">{sensor.unit}</span>
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={inView ? { width: `${pct}%` } : { width: 0 }}
          transition={{ duration: 0.8, delay: 0.3 + index * 0.06, ease: [0.4, 0, 0.2, 1] }}
          className={`h-full rounded-full ${sensor.color}`}
        />
      </div>
    </motion.div>
  )
}

export function SensorGrid() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)

  return (
    <section id="dashboard" ref={ref} className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-12"
        >
          <span className="inline-block text-xs font-medium tracking-widest uppercase text-accent mb-3">
            Live Sensor Data
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
            Real-Time Physical Measurements
          </h2>
          <p className="mt-3 text-muted-foreground text-base max-w-xl mx-auto">
            Direct readings from our global sensor network, updated every 60 seconds.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {SENSORS.map((sensor, i) => (
            <SensorCard key={sensor.name} sensor={sensor} index={i} inView={inView} />
          ))}
        </div>
      </div>
    </section>
  )
}
