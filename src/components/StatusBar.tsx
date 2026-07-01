import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, Zap, AlertTriangle, BarChart3, Clock } from 'lucide-react'

function useClock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return time
}

const STATS = [
  { label: 'Live Sensors', value: '2,847', icon: Activity, pulse: true },
  { label: 'Global Avg AQI', value: '58', icon: BarChart3, pulse: false },
  { label: 'High Pollution Zones', value: '124', icon: AlertTriangle, pulse: true },
  { label: 'AI Forecast Accuracy', value: '94%', icon: Zap, pulse: false },
]

export function StatusBar() {
  const clock = useClock()

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="bg-muted/50 border-b border-border"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 overflow-x-auto px-4 md:px-6 py-2">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-2 shrink-0 text-xs"
          >
            <div className="relative">
              <stat.icon className="h-3.5 w-3.5 text-muted-foreground" />
              {stat.pulse && (
                <span className="absolute -top-0.5 -right-0.5 flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent" />
                </span>
              )}
            </div>
            <span className="text-muted-foreground whitespace-nowrap">{stat.label}</span>
            <span className="font-mono font-semibold text-foreground text-xs">
              {stat.value}
            </span>
          </div>
        ))}
        <div className="flex items-center gap-2 shrink-0 text-xs">
          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-muted-foreground whitespace-nowrap">Last Update</span>
          <span className="font-mono font-semibold text-foreground text-xs">
            {clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
