import { motion } from 'framer-motion'
import { MapPin, Thermometer, Wind, Droplets, Gauge } from 'lucide-react'
import { Button } from '@blinkdotnew/ui'
import type { AQIData } from '@/hooks/useAirQuality'

interface HeroSectionProps {
  aqiData: AQIData | null
  isLoading: boolean
}

function getAqiStatus(aqi: number): { label: string; color: string; bgClass: string } {
  if (aqi <= 50) return { label: 'Good', color: '#16a34a', bgClass: 'bg-green-600' }
  if (aqi <= 100) return { label: 'Moderate', color: '#d97706', bgClass: 'bg-amber-500' }
  if (aqi <= 150) return { label: 'Unhealthy (Sensitive)', color: '#ea580c', bgClass: 'bg-orange-500' }
  return { label: 'Unhealthy', color: '#dc2626', bgClass: 'bg-red-600' }
}

function getAqiColor(aqi: number): string {
  if (aqi <= 50) return '#16a34a'
  if (aqi <= 100) return '#d97706'
  if (aqi <= 150) return '#ea580c'
  return '#dc2626'
}

export function HeroSection({ aqiData, isLoading }: HeroSectionProps) {
  const aqi = aqiData?.aqi ?? 0
  const status = getAqiStatus(aqi)
  const aqiColor = getAqiColor(aqi)

  return (
    <section
      className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden"
    >
      {/* Background subtle gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted border border-border text-xs font-medium text-muted-foreground mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              Real-Time Environmental Intelligence
            </div>

            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1] mb-5">
              Monitor Air.{' '}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
                Protect Lives.
              </span>
            </h1>

            <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-lg mb-8">
              Real-time air quality intelligence powered by 2,847 live sensors across 194
              countries. AURA AI analyzes pollution patterns, forecasts risks, and gives you
              personalized health guidance — all in one place.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button
                size="sm"
                onClick={() =>
                  document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-5 py-2.5 text-sm font-medium rounded-xl shadow-card hover:shadow-md transition-shadow duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                View Live Dashboard
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  document.getElementById('aura')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-5 py-2.5 text-sm font-medium rounded-xl border-border hover:bg-muted transition-colors duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                Meet AURA AI
              </Button>
            </div>
          </motion.div>

          {/* Right column: AQI card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: 0.4 }}
          >
            <div className="bg-card border border-border rounded-2xl shadow-card p-6 md:p-8">
              {/* Location header */}
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="h-4 w-4 text-primary" />
                {isLoading ? (
                  <div className="h-5 w-32 bg-muted rounded animate-pulse" />
                ) : (
                  <span className="font-heading font-semibold text-sm text-foreground">
                    {aqiData?.cityName ?? 'Nairobi'}, {aqiData?.country ?? 'KE'}
                  </span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/15 border border-accent/30 text-[10px] font-medium text-accent">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent" />
                  </span>
                  LIVE
                </span>
              </div>

              {/* AQI large display */}
              <div className="flex items-end gap-3 mb-3">
                {isLoading ? (
                  <div className="h-14 w-24 bg-muted rounded animate-pulse" />
                ) : (
                  <span
                    className="font-mono text-5xl md:text-6xl font-bold tracking-tighter leading-none"
                    style={{ color: aqiColor }}
                  >
                    {aqi}
                  </span>
                )}
                <span className="font-heading font-semibold text-lg text-muted-foreground leading-none pb-1">
                  {isLoading ? '...' : status.label}
                </span>
              </div>

              {/* AQI scale bar */}
              <div className="h-2 rounded-full w-full bg-muted overflow-hidden mb-6">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${Math.min((aqi / 300) * 100, 100)}%`,
                    background: `linear-gradient(to right, #16a34a, #d97706, #ea580c, #dc2626)`,
                  }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-muted-foreground mb-6">
                <span>0</span><span>50</span><span>100</span><span>150</span><span>200</span><span>300+</span>
              </div>

              {/* Metric tiles */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Temp', value: aqiData?.temperature != null ? `${Math.round(aqiData.temperature)}°C` : '--', icon: Thermometer },
                  { label: 'Humidity', value: aqiData?.humidity != null ? `${aqiData.humidity}%` : '--', icon: Droplets },
                  { label: 'Wind', value: aqiData?.windSpeed != null ? `${aqiData.windSpeed} m/s` : '--', icon: Wind },
                  { label: 'Pressure', value: aqiData?.pressure != null ? `${aqiData.pressure} hPa` : '--', icon: Gauge },
                  { label: 'PM2.5', value: aqiData?.pm25 != null ? `${aqiData.pm25.toFixed(1)} µg` : '--', icon: Droplets },
                  { label: 'UV Index', value: '3.2', icon: Thermometer },
                ].map((tile) => (
                  <div
                    key={tile.label}
                    className="flex flex-col items-center justify-center rounded-xl bg-muted/50 border border-border p-2.5 transition-colors duration-150 hover:bg-muted"
                  >
                    <tile.icon className="h-3.5 w-3.5 text-muted-foreground mb-1" />
                    <span className="text-[10px] text-muted-foreground">{tile.label}</span>
                    <span className="font-mono text-xs font-semibold text-foreground mt-0.5">
                      {tile.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
