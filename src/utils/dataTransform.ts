import type { MetricId } from '../../config/metrics.config'
import { METRICS } from '../../config/metrics.config'
import type { DataPoint } from './anomalyDetect'

/**
 * Aggregates a set of data points for a single metric according to its aggregation rules:
 * - revenue: SUM
 * - dau: SUM (or MAX/mean if appropriate, but spec says SUM)
 * - conversion_rate: weighted average (we weight by DAU/volume, or simple mean if DAU not present)
 * - churn_rate: weighted average (weighted by DAU, or simple mean)
 * - nps: average (mean)
 */
export function aggregateValue(points: DataPoint[], metricId: MetricId, allPointsOfDate: DataPoint[] = []): number {
  if (points.length === 0) return 0

  const config = METRICS[metricId]
  if (!config) return 0

  if (metricId === 'revenue' || metricId === 'dau') {
    return points.reduce((sum, p) => sum + p.value, 0)
  }

  if (metricId === 'nps') {
    return points.reduce((sum, p) => sum + p.value, 0) / points.length
  }

  // Rate metrics (conversion_rate, churn_rate):
  // If we can find corresponding DAU (user count) for the same date/segment, we use it as weight.
  // Otherwise, we do a simple mean.
  let totalWeight = 0
  let weightedSum = 0

  for (const p of points) {
    let weight = 1
    // Try to find DAU for this segment and date to act as weight
    if (allPointsOfDate.length > 0) {
      const dauPoint = allPointsOfDate.find(
        dp => dp.date === p.date &&
              dp.metric_name === 'dau' &&
              dp.segment_value === p.segment_value
      )
      if (dauPoint) {
        weight = dauPoint.value
      }
    }
    weightedSum += p.value * weight
    totalWeight += weight
  }

  return totalWeight > 0 ? weightedSum / totalWeight : 0
}

/**
 * Groups and aggregates timeseries data by date and metric_name.
 */
export function aggregateTimeseries(
  data: DataPoint[],
  granularity: 'daily' | 'weekly' | 'monthly',
  selectedSegmentType: string | null = null,
  selectedSegmentValues: string[] = []
): DataPoint[] {
  // 1. Filter by segment if specified
  let filtered = data
  if (selectedSegmentType && selectedSegmentType !== 'all') {
    filtered = filtered.filter(p => p.segment === selectedSegmentType)
    if (selectedSegmentValues.length > 0) {
      filtered = filtered.filter(p => selectedSegmentValues.includes(p.segment_value))
    }
  }

  // 2. Group by date bucket and metric
  const groups: Record<string, DataPoint[]> = {}

  for (const p of filtered) {
    const bucketDate = getBucketDate(p.date, granularity)
    const key = `${bucketDate}::${p.metric_name}`
    if (!groups[key]) groups[key] = []
    groups[key].push(p)
  }

  // 3. Aggregate each bucket
  const aggregated: DataPoint[] = []

  for (const key of Object.keys(groups)) {
    const [date, metric_name] = key.split('::')
    const points = groups[key]
    const metricId = metric_name as MetricId

    // For rates weighted aggregation, we pass filtered points to look up DAU weights
    const value = aggregateValue(points, metricId, filtered)
    const target = aggregateValue(
      points.map(p => ({ ...p, value: p.target })),
      metricId,
      filtered.map(p => ({ ...p, value: p.target }))
    )

    // Check if any point in the group is flagged as anomaly
    const is_anomaly = points.some(p => p.is_anomaly)
    const avgYoY = points.reduce((sum, p) => sum + (p.yoy_change_pct || 0), 0) / points.length

    aggregated.push({
      date,
      metric_name,
      value: Math.round(value * 100) / 100,
      target: Math.round(target * 100) / 100,
      segment: selectedSegmentType || 'all',
      segment_value: selectedSegmentValues.join(', ') || 'All',
      yoy_change_pct: Math.round(avgYoY * 100) / 100,
      is_anomaly,
    })
  }

  // Sort by date ascending
  return aggregated.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

/**
 * Returns the start of the week or start of the month for grouping.
 */
function getBucketDate(dateStr: string, granularity: 'daily' | 'weekly' | 'monthly'): string {
  const d = new Date(dateStr)
  if (granularity === 'daily') return dateStr

  if (granularity === 'weekly') {
    // Start of the week (Sunday)
    const day = d.getDay()
    const diff = d.getDate() - day
    const sunday = new Date(d.setDate(diff))
    return sunday.toISOString().slice(0, 10)
  }

  // Monthly: Start of the month (YYYY-MM-01)
  return `${dateStr.slice(0, 7)}-01`
}

/**
 * Calculates a simple trailing moving average overlay.
 */
export function calculateMovingAverage(data: DataPoint[], windowSize: number): number[] {
  const values = data.map(d => d.value)
  const result: number[] = []

  for (let i = 0; i < values.length; i++) {
    if (i < windowSize - 1) {
      // Not enough preceding points, compute mean of what is available
      const slice = values.slice(0, i + 1)
      const sum = slice.reduce((a, b) => a + b, 0)
      result.push(sum / slice.length)
    } else {
      const slice = values.slice(i - windowSize + 1, i + 1)
      const sum = slice.reduce((a, b) => a + b, 0)
      result.push(sum / windowSize)
    }
  }

  return result.map(v => Math.round(v * 100) / 100)
}

/**
 * Formats a funnel from the metric values (Awareness -> Trial -> Paid Conversion)
 * Let's construct a synthetic conversion funnel using:
 * Stage 1: Awareness (DAU * 10 - represent impressions/visitors)
 * Stage 2: Trial (DAU - representing active trial/signups)
 * Stage 3: Paid (DAU * Conversion Rate / 100)
 */
export function getFunnelData(overviewData: Record<MetricId, number>) {
  const dau = overviewData.dau || 10000
  const cvr = overviewData.conversion_rate || 3.0

  const awareness = Math.round(dau * 5)
  const trial = Math.round(dau)
  const paid = Math.round((trial * cvr) / 100)

  return [
    { stage: 'Awareness', value: awareness, pct: 100 },
    { stage: 'Trial Signups', value: trial, pct: Math.round((trial / awareness) * 100) },
    { stage: 'Paid Conversion', value: paid, pct: Math.round((paid / trial) * 100) },
  ]
}
