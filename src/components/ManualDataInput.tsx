import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Save, X, Thermometer, Wind, Droplets, Gauge, MapPin, Globe } from 'lucide-react'
import { Button } from '@blinkdotnew/ui'
import { useAuth } from '@/hooks/useAuth'
import { useManualData } from '@/hooks/useManualData'
import toast from 'react-hot-toast'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ManualDataInputProps {
  isOpen: boolean
  onClose: () => void
  prefilledCity?: string
}

interface FormFields {
  cityName: string
  country: string
  aqi: string
  pm25: string
  pm10: string
  co: string
  no2: string
  so2: string
  o3: string
  temperature: string
  humidity: string
  windSpeed: string
  pressure: string
  notes: string
}

const emptyForm: FormFields = {
  cityName: '',
  country: '',
  aqi: '',
  pm25: '',
  pm10: '',
  co: '',
  no2: '',
  so2: '',
  o3: '',
  temperature: '',
  humidity: '',
  windSpeed: '',
  pressure: '',
  notes: '',
}

// ---------------------------------------------------------------------------
// Input field component
// ---------------------------------------------------------------------------

function Field({
  label,
  unit,
  icon: Icon,
  value,
  onChange,
  placeholder,
}: {
  label: string
  unit?: string
  icon: typeof Thermometer
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <div className="space-y-1">
      <label className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
        <Icon className="h-3 w-3" />
        {label}{unit && <span className="text-muted-foreground/60">({unit})</span>}
      </label>
      <input
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-9 px-3 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors duration-150"
      />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ManualDataInput({ isOpen, onClose, prefilledCity }: ManualDataInputProps) {
  const { user } = useAuth()
  const { submitData, isSaving } = useManualData(user?.id)
  const [form, setForm] = useState<FormFields>(() => ({
    ...emptyForm,
    cityName: prefilledCity ?? '',
  }))
  const [error, setError] = useState<string | null>(null)

  // Update city when prefilledCity changes
  if (prefilledCity && !form.cityName) {
    setForm((prev) => ({ ...prev, cityName: prefilledCity }))
  }

  const set = (key: keyof FormFields) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!form.cityName.trim()) {
      setError('City name is required.')
      return
    }

    const record = await submitData({
      cityName: form.cityName.trim(),
      country: form.country.trim(),
      aqi: parseFloat(form.aqi) || 0,
      pm25: parseFloat(form.pm25) || 0,
      pm10: parseFloat(form.pm10) || 0,
      co: parseFloat(form.co) || 0,
      no2: parseFloat(form.no2) || 0,
      so2: parseFloat(form.so2) || 0,
      o3: parseFloat(form.o3) || 0,
      temperature: parseFloat(form.temperature) || 0,
      humidity: parseFloat(form.humidity) || 0,
      windSpeed: parseFloat(form.windSpeed) || 0,
      pressure: parseFloat(form.pressure) || 0,
      notes: form.notes.trim(),
    })

    if (record) {
      toast.success(`Data saved for ${form.cityName.trim()}`)
      setForm({ ...emptyForm, cityName: '' })
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-start justify-center pt-20 px-4 pb-10 overflow-y-auto"
        >
          {/* Backdrop */}
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="relative bg-card border border-border rounded-2xl shadow-xl w-full max-w-2xl p-6 md:p-8"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-150"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="mb-6">
              <h2 className="font-heading text-xl font-bold text-foreground tracking-tight">
                Submit Environmental Data
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Enter your own air quality readings for any location. This data will be saved to your account.
              </p>
            </div>

            {!user ? (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">Sign in to submit data.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Location fields */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                      <MapPin className="h-3 w-3" />
                      City Name *
                    </label>
                    <input
                      type="text"
                      value={form.cityName}
                      onChange={(e) => set('cityName')(e.target.value)}
                      placeholder="e.g. Mumbai"
                      required
                      className="w-full h-9 px-3 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors duration-150"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                      <Globe className="h-3 w-3" />
                      Country
                    </label>
                    <input
                      type="text"
                      value={form.country}
                      onChange={(e) => set('country')(e.target.value)}
                      placeholder="e.g. India"
                      className="w-full h-9 px-3 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors duration-150"
                    />
                  </div>
                </div>

                {/* Primary pollutants */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Field label="AQI" icon={Gauge} value={form.aqi} onChange={set('aqi')} placeholder="0-500" />
                  <Field label="PM2.5" unit="µg/m³" icon={Droplets} value={form.pm25} onChange={set('pm25')} />
                  <Field label="PM10" unit="µg/m³" icon={Droplets} value={form.pm10} onChange={set('pm10')} />
                  <Field label="CO" unit="µg/m³" icon={Wind} value={form.co} onChange={set('co')} />
                </div>

                {/* Secondary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Field label="NO₂" unit="µg/m³" icon={Wind} value={form.no2} onChange={set('no2')} />
                  <Field label="SO₂" unit="µg/m³" icon={Wind} value={form.so2} onChange={set('so2')} />
                  <Field label="O₃" unit="µg/m³" icon={Wind} value={form.o3} onChange={set('o3')} />
                  <Field label="Temperature" unit="°C" icon={Thermometer} value={form.temperature} onChange={set('temperature')} />
                </div>

                {/* Weather */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <Field label="Humidity" unit="%" icon={Droplets} value={form.humidity} onChange={set('humidity')} />
                  <Field label="Wind" unit="m/s" icon={Wind} value={form.windSpeed} onChange={set('windSpeed')} />
                  <Field label="Pressure" unit="hPa" icon={Gauge} value={form.pressure} onChange={set('pressure')} />
                </div>

                {/* Notes */}
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                    Notes (optional)
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => set('notes')(e.target.value)}
                    placeholder="Any additional notes about this reading..."
                    rows={2}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors duration-150 resize-none"
                  />
                </div>

                {/* Error */}
                {error && (
                  <p className="text-xs text-destructive">{error}</p>
                )}

                {/* Submit */}
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" size="sm" type="button" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button size="sm" type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5 mr-1.5" />
                        Save Data
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
