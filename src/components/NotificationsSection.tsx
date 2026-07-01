import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Activity, Check, Zap, MapPin } from 'lucide-react'

interface Notification {
  icon: typeof AlertTriangle
  iconBg: string
  iconColor: string
  title: string
  description: string
  time: string
}

const NOTIFICATIONS: Notification[] = [
  {
    icon: AlertTriangle,
    iconBg: 'bg-destructive/15',
    iconColor: 'text-destructive',
    title: 'AQI Forecast Alert',
    description: 'Air quality expected to reach unhealthy levels by 6 PM. Sensitive groups should limit outdoor activity.',
    time: '10 min ago',
  },
  {
    icon: Activity,
    iconBg: 'bg-chart-4/15',
    iconColor: 'text-chart-4',
    title: 'PM2.5 Sensor Update',
    description: 'Downtown sensor station reports spike to 48 µg/m³ — 9.6x WHO guideline. Investigating source.',
    time: '28 min ago',
  },
  {
    icon: Check,
    iconBg: 'bg-green-500/15',
    iconColor: 'text-green-500',
    title: 'Morning Window Open',
    description: 'Current AQI of 38 is in the Good range. Safe to open windows and ventilate your home.',
    time: '1 hour ago',
  },
  {
    icon: Zap,
    iconBg: 'bg-purple-500/15',
    iconColor: 'text-purple-500',
    title: 'AURA Weekly Forecast',
    description: 'Your weekly air quality forecast is ready. This week looks better than average — view the full report.',
    time: '3 hours ago',
  },
  {
    icon: MapPin,
    iconBg: 'bg-accent/15',
    iconColor: 'text-accent',
    title: 'Pollution Zone Alert',
    description: 'Industrial zone emissions detected 12km northwest. Wind pushing pollutants toward residential areas.',
    time: '5 hours ago',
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

export function NotificationsSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)

  return (
    <section className="py-20 md:py-28 bg-muted/30">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-12"
        >
          <span className="inline-block text-xs font-medium tracking-widest uppercase text-accent mb-3">
            Notifications Center
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
            Smart Alerts
          </h2>
          <p className="mt-3 text-muted-foreground text-base max-w-xl mx-auto">
            Context-aware notifications that keep you informed about environmental changes affecting your area.
          </p>
        </motion.div>

        <div className="space-y-3">
          {NOTIFICATIONS.map((notif, i) => (
            <motion.div
              key={notif.title}
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.3, delay: i * 0.07, ease: [0.4, 0, 0.2, 1] }}
              className="bg-card border border-border rounded-xl shadow-card p-4 flex items-start gap-3.5 hover:shadow-md hover:scale-[1.005] transition-all duration-200"
            >
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${notif.iconBg}`}>
                <notif.icon className={`h-4 w-4 ${notif.iconColor}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">{notif.title}</span>
                  <span className="text-[10px] text-muted-foreground font-mono whitespace-nowrap shrink-0 mt-0.5">
                    {notif.time}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {notif.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
