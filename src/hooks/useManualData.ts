import { useState, useCallback } from 'react'
import { blink } from '@/blink/client'
import type { AQIData } from './useAirQuality'

// ---------------------------------------------------------------------------
// Type for manually-submitted environmental data rows
// ---------------------------------------------------------------------------

export interface ManualDataRow {
  id: string
  userId: string
  cityName: string
  country: string
  aqi: number
  pm25: number
  pm10: number
  co: number
  no2: number
  so2: number
  o3: number
  temperature: number
  humidity: number
  windSpeed: number
  pressure: number
  notes: string
  isManual: number
  createdAt: string
}

const table = blink.db.table<ManualDataRow>('environmental_data')

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useManualData(userId: string | undefined) {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submitData = useCallback(
    async (data: Omit<ManualDataRow, 'id' | 'userId' | 'isManual' | 'createdAt'>) => {
      if (!userId) {
        setError('You must be signed in to submit data.')
        return null
      }
      setIsSaving(true)
      setError(null)

      try {
        const record = await table.create({
          userId,
          cityName: data.cityName,
          country: data.country,
          aqi: data.aqi,
          pm25: data.pm25,
          pm10: data.pm10,
          co: data.co,
          no2: data.no2,
          so2: data.so2,
          o3: data.o3,
          temperature: data.temperature,
          humidity: data.humidity,
          windSpeed: data.windSpeed,
          pressure: data.pressure,
          notes: data.notes,
          isManual: 1,
          createdAt: new Date().toISOString(),
        })
        return record
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to save data'
        setError(msg)
        return null
      } finally {
        setIsSaving(false)
      }
    },
    [userId],
  )

  const listUserEntries = useCallback(async () => {
    if (!userId) return []
    try {
      return await table.list({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        limit: 50,
      })
    } catch {
      return []
    }
  }, [userId])

  return { submitData, listUserEntries, isSaving, error }
}

// ---------------------------------------------------------------------------
// Map a ManualDataRow into the AQIData shape so we can display it everywhere
// ---------------------------------------------------------------------------

export function manualRowToAQI(row: ManualDataRow): AQIData {
  return {
    aqi: Number(row.aqi) || 0,
    pm25: Number(row.pm25) || 0,
    pm10: Number(row.pm10) || 0,
    co: Number(row.co) || 0,
    no2: Number(row.no2) || 0,
    so2: Number(row.so2) || 0,
    o3: Number(row.o3) || 0,
    temperature: Number(row.temperature) || 0,
    humidity: Number(row.humidity) || 0,
    windSpeed: Number(row.windSpeed) || 0,
    pressure: Number(row.pressure) || 0,
    cityName: row.cityName,
    country: row.country,
    lat: 0,
    lon: 0,
  }
}
