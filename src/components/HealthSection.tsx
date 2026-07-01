import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, Clock, Droplets, AlertTriangle } from 'lucide-react'

interface Warning {
  title: string
  description: string
  severity: 'amber' | 'green' | 'red'
  icon: typeof AlertTriangle
}

const WARNINGS: Warning[] = [
  {
    title: 'Elevated PM2.5 Exposure',
    description: 'Current levels are 2.4x WHO guidelines. Sensitive groups should limit prolonged outdoor exertion.',
    severity: 'amber',
    icon: AlertTriangle,
  },
  {
    title: 'Ozone Advisory — Afternoon Peak',
    description: 'Ground-level ozone expected to reach unhealthy levels between 2-6 PM. Close windows during peak hours.',
    severity: 'amber',
    icon: AlertTriangle,
  },
  {
    title: 'Air Quality Improving',
    description: 'Wind patterns shifting favorably — expect good air quality by tomorrow morning. Safe for all outdoor activities.',
    severity: 'green',
    icon: AlertTriangle,
  },
  {
    title: 'Industrial Emission Event',
    description: 'Elevated SO₂ levels detected from nearby industrial zone. Residents within 5km should remain indoors for the next 4 hours.',
    severity: 'red',
    icon: AlertTriangle,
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

const severityBadge: Record<string, { bg: string; text: string; ring: string }> = {
  amber: { bg: 'bg-chart-4/15', text: 'text-chart-4', ring: 'ring-chart-4/30' },
  green: { bg: 'bg-green-500/15', text: 'text-green-500', ring: 'ring-green-500/30' },
  red: { bg: 'bg-destructive/15', text: 'text-destructive', ring: 'ring-destructive/30' },
}

function ExposureDial({ score, inView }: { score: number; inView: boolean }) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const pct = score / 100
  const offset = circumference - pct * circumference * 0.75 // 270 degree arc

  return (
    <div className="flex flex-col items-center">
      <svg width="140" height="140" viewBox="0 0 140 140" className="-rotate-[135deg]">
        <defs>
          <linearGradient id="riskGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(var(--chart-3))" />
            <stop offset="50%" stopColor="hsl(var(--chart-4))" />
            <stop offset="100%" stopColor="hsl(var(--destructive))" />
          </linearGradient>
        </defs>
        <circle cx="70" cy="70" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
        <motion.circle
          cx="70" cy="70" r={radius}
          fill="none"
          stroke="url(#riskGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${circumference * 0.75} ${circumference}`}
          strokeDashoffset={circumference * 0.75}
          initial={{ strokeDashoffset: circumference * 0.75 }}
          animate={inView ? { strokeDashoffset: offset } : { strokeDashoffset: circumference * 0.75 }}
          transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
        />
      </svg>
      <span className="font-mono text-3xl font-bold text-foreground -mt-16">{score}</span>
      <span className="text-xs text-muted-foreground">/100</span>
      <span className="font-heading font-semibold text-sm text-chart-4 mt-1">Moderate Risk</span>
    </div>
  )
}

export function HealthSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)

  return (
    <section id="health" ref={ref} className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-12"
        >
          <span className="inline-block text-xs font-medium tracking-widest uppercase text-chart-5 mb-3">
            Public Health Protection
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
            Health Risk Assessment
          </h2>
          <p className="mt-3 text-muted-foreground text-base max-w-xl mx-auto">
            Understand how current air quality affects your health with personalized exposure analysis and actionable guidance.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 md:gap-10">
          {/* Left: Exposure score */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            className="flex flex-col items-center gap-6"
          >
            <div className="bg-card border border-border rounded-2xl shadow-card p-8 w-full">
              <h3 className="font-heading font-semibold text-sm text-foreground text-center mb-6">
                Exposure Risk Score
              </h3>
              <ExposureDial score={42} inView={inView} />
              <p className="text-xs text-muted-foreground text-center mt-4 max-w-[220px] mx-auto">
                Based on your location, activity patterns, and current pollutant concentrations.
              </p>
            </div>

            {/* Stat tiles */}
            <div className="grid grid-cols-2 gap-3 w-full">
              <div className="bg-card border border-border rounded-xl shadow-card p-4 text-center hover:shadow-md transition-shadow duration-200">
                <Clock className="h-4 w-4 text-accent mx-auto mb-1.5" />
                <span className="font-mono text-lg font-bold text-foreground">3.2h</span>
                <span className="block text-[10px] text-muted-foreground mt-0.5">Safe Outdoor Time</span>
              </div>
              <div className="bg-card border border-border rounded-xl shadow-card p-4 text-center hover:shadow-md transition-shadow duration-200">
                <Droplets className="h-4 w-4 text-accent mx-auto mb-1.5" />
                <span className="font-mono text-lg font-bold text-foreground">18.4µg</span>
                <span className="block text-[10px] text-muted-foreground mt-0.5">PM2.5 Inhaled (est.)</span>
              </div>
            </div>
          </motion.div>

          {/* Right: Health warnings */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="bg-card border border-border rounded-2xl shadow-card p-5 md:p-6">
              <h3 className="font-heading font-semibold text-sm text-foreground mb-4">
                Active Health Warnings
              </h3>
              <div className="space-y-3">
                {WARNINGS.map((warning, i) => {
                  const badge = severityBadge[warning.severity]
                  return (
                    <motion.div
                      key={warning.title}
                      initial={{ opacity: 0, x: 12 }}
                      animate={inView ? { opacity: 1, x: 0 } : {}}
                      transition={{ duration: 0.3, delay: 0.2 + i * 0.08, ease: [0.4, 0, 0.2, 1] }}
                      className={`flex items-start gap-3 p-3 rounded-xl border ${badge.ring} ${badge.bg} border-transparent`}
                    >
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${badge.bg} ${badge.text}`}>
                        <Heart className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <span className={`text-xs font-semibold ${badge.text}`}>{warning.title}</span>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          {warning.description}
                        </p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
