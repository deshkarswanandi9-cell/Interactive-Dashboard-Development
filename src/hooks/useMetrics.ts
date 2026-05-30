import { useQuery } from '@tanstack/react-query'
import type { DataPoint } from '../utils/anomalyDetect'

// Direct JSON imports for compile-time safety and self-containment
import timeseriesRaw from '../data/synthetic/metrics_timeseries.json'
import eventsRaw from '../data/synthetic/events.json'
import targetsRaw from '../data/synthetic/targets.json'
import dimensionsRaw from '../data/synthetic/dimensions.json'

export interface EventAnnotation {
  event_id: string
  date: string
  label: string
  description: string
  impact: 'positive' | 'negative' | 'neutral'
  affects: string // comma-separated metric names
}

export interface MetricTarget {
  metric_name: string
  period: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual'
  target_value: number
  warning_pct: number
  critical_pct: number
  owner: string
}

export interface DimensionHierarchy {
  segment: string
  segment_value: string
  parent: string | null
  icon: string
  color_hex: string
}

// Simulated data loaders to mimic network latency & TanStack Query compliance
const fetchTimeseries = async (): Promise<DataPoint[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(timeseriesRaw as DataPoint[]), 100)
  })
}

const fetchEvents = async (): Promise<EventAnnotation[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(eventsRaw as EventAnnotation[]), 50)
  })
}

const fetchTargets = async (): Promise<MetricTarget[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(targetsRaw as MetricTarget[]), 50)
  })
}

const fetchDimensions = async (): Promise<DimensionHierarchy[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(dimensionsRaw as DimensionHierarchy[]), 50)
  })
}

export function useMetrics() {
  const timeseriesQuery = useQuery({
    queryKey: ['metrics_timeseries'],
    queryFn: fetchTimeseries,
    staleTime: 1000 * 60 * 60, // Keep in cache
  })

  const eventsQuery = useQuery({
    queryKey: ['events'],
    queryFn: fetchEvents,
    staleTime: 1000 * 60 * 60,
  })

  const targetsQuery = useQuery({
    queryKey: ['targets'],
    queryFn: fetchTargets,
    staleTime: 1000 * 60 * 60,
  })

  const dimensionsQuery = useQuery({
    queryKey: ['dimensions'],
    queryFn: fetchDimensions,
    staleTime: 1000 * 60 * 60,
  })

  const isLoading =
    timeseriesQuery.isLoading ||
    eventsQuery.isLoading ||
    targetsQuery.isLoading ||
    dimensionsQuery.isLoading

  const isError =
    timeseriesQuery.isError ||
    eventsQuery.isError ||
    targetsQuery.isError ||
    dimensionsQuery.isError

  return {
    timeseries: timeseriesQuery.data || [],
    events: eventsQuery.data || [],
    targets: targetsQuery.data || [],
    dimensions: dimensionsQuery.data || [],
    isLoading,
    isError,
    refetchAll: () => {
      timeseriesQuery.refetch()
      eventsQuery.refetch()
      targetsQuery.refetch()
      dimensionsQuery.refetch()
    },
  }
}
