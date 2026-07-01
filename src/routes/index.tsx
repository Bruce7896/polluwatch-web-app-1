import { useState, useCallback } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useAirQuality } from '@/hooks/useAirQuality'
import type { AQIData } from '@/hooks/useAirQuality'
import { Navbar } from '@/components/Navbar'
import { StatusBar } from '@/components/StatusBar'
import { HeroSection } from '@/components/HeroSection'
import { GlobalSearch } from '@/components/GlobalSearch'
import { ManualDataInput } from '@/components/ManualDataInput'
import { SensorGrid } from '@/components/SensorGrid'
import { ForecastSection } from '@/components/ForecastSection'
import { AuraChat } from '@/components/AuraChat'
import { MapSection } from '@/components/MapSection'
import { DigitalTwin } from '@/components/DigitalTwin'
import { CityComparison } from '@/components/CityComparison'
import { HealthSection } from '@/components/HealthSection'
import { AnalyticsSection } from '@/components/AnalyticsSection'
import { NotificationsSection } from '@/components/NotificationsSection'
import { Footer } from '@/components/Footer'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'PolluWatch — Global Air Quality Intelligence' },
      {
        name: 'description',
        content:
          'Monitor air quality worldwide with real-time sensor data, AI-powered forecasts, and health risk guidance. Powered by AURA environmental AI.',
      },
    ],
  }),
  component: Home,
})

function Home() {
  const [city, setCity] = useState<string | null>(null)
  const { data: aqiData, isLoading: aqiLoading } = useAirQuality(city)
  const [manualOpen, setManualOpen] = useState(false)
  const [manualCity, setManualCity] = useState('')
  const [searchData, setSearchData] = useState<AQIData | null>(null)

  // Combine API + manual search data; manual takes priority
  const displayData = searchData ?? aqiData

  const handleLocationData = useCallback((data: AQIData | null) => {
    setSearchData(data)
  }, [])

  const handleAddManual = useCallback((cityName: string) => {
    setManualCity(cityName)
    setManualOpen(true)
  }, [])

  return (
    <div className="flex flex-col min-h-dvh">
      <Navbar onCitySearch={setCity} onOpenManual={() => setManualOpen(true)} />
      <StatusBar />
      <main className="flex-1">
        <HeroSection aqiData={displayData} isLoading={aqiLoading} />
        <GlobalSearch
          onLocationData={handleLocationData}
          onAddManual={handleAddManual}
          currentCity={city}
        />
        <SensorGrid />
        <ForecastSection />
        <AuraChat />
        <MapSection />
        <DigitalTwin />
        <CityComparison />
        <HealthSection />
        <AnalyticsSection />
        <NotificationsSection />
      </main>
      <Footer />
      <ManualDataInput
        isOpen={manualOpen}
        onClose={() => setManualOpen(false)}
        prefilledCity={manualCity}
      />
    </div>
  )
}
