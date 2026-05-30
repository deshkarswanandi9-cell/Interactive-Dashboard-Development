import { useSearchParams } from 'react-router-dom'
import { useCallback, useMemo } from 'react'
import type { MetricId } from '../../config/metrics.config'

export interface FilterState {
  startDate: string
  endDate: string
  metrics: MetricId[]
  segmentType: string // 'all' | 'region' | 'product' | 'channel'
  segmentValues: string[]
  granularity: 'daily' | 'weekly' | 'monthly'
  comparisonMode: boolean
  showTargets: boolean
  showEvents: boolean
}

// Default values: last 90 days from the latest date in dataset (which is 2025-12-31)
const DEFAULT_START = '2025-10-01'
const DEFAULT_END = '2025-12-31'
const DEFAULT_METRICS: MetricId[] = ['revenue', 'dau', 'conversion_rate']

export function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo<FilterState>(() => {
    const startDate = searchParams.get('startDate') || DEFAULT_START
    const endDate = searchParams.get('endDate') || DEFAULT_END
    
    const metricsStr = searchParams.get('metrics')
    const metrics = metricsStr
      ? (metricsStr.split(',').filter(Boolean) as MetricId[])
      : DEFAULT_METRICS

    const segmentType = searchParams.get('segmentType') || 'all'
    
    const segValuesStr = searchParams.get('segmentValues')
    const segmentValues = segValuesStr ? segValuesStr.split(',').filter(Boolean) : []

    const granularity = (searchParams.get('granularity') || 'daily') as 'daily' | 'weekly' | 'monthly'
    const comparisonMode = searchParams.get('comparisonMode') === 'true'
    const showTargets = searchParams.get('showTargets') !== 'false' // default true
    const showEvents = searchParams.get('showEvents') !== 'false' // default true

    return {
      startDate,
      endDate,
      metrics,
      segmentType,
      segmentValues,
      granularity,
      comparisonMode,
      showTargets,
      showEvents,
    }
  }, [searchParams])

  const setFilters = useCallback(
    (newFilters: Partial<FilterState>) => {
      const updated = new URLSearchParams(searchParams)
      
      const merged = { ...filters, ...newFilters }

      updated.set('startDate', merged.startDate)
      updated.set('endDate', merged.endDate)
      updated.set('metrics', merged.metrics.join(','))
      updated.set('segmentType', merged.segmentType)
      updated.set('segmentValues', merged.segmentValues.join(','))
      updated.set('granularity', merged.granularity)
      updated.set('comparisonMode', String(merged.comparisonMode))
      updated.set('showTargets', String(merged.showTargets))
      updated.set('showEvents', String(merged.showEvents))

      setSearchParams(updated)
    },
    [filters, searchParams, setSearchParams]
  )

  const resetFilters = useCallback(() => {
    setSearchParams({
      startDate: DEFAULT_START,
      endDate: DEFAULT_END,
      metrics: DEFAULT_METRICS.join(','),
      segmentType: 'all',
      segmentValues: '',
      granularity: 'daily',
      comparisonMode: 'false',
      showTargets: 'true',
      showEvents: 'true',
    })
  }, [setSearchParams])

  return {
    filters,
    setFilters,
    resetFilters,
  }
}
