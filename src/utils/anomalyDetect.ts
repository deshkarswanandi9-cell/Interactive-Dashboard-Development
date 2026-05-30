// ─────────────────────────────────────────────────────────
//  Anomaly Detection Implementation
// ─────────────────────────────────────────────────────────

export interface DataPoint {
  date: string
  metric_name: string
  value: number
  target: number
  segment: string
  segment_value: string
  yoy_change_pct?: number
  is_anomaly?: boolean
}

export interface AnomalyResult {
  date: string
  metric_name: string
  segment_value: string
  value: number
  expectedValue: number
  score: number // Z-score or deviation percentage
  method: 'zscore' | 'iqr'
  severity: 'red' | 'amber'
}

/**
 * Detects anomalies using a 30-day rolling Z-score method.
 * Z-score = (value - rolling_mean) / rolling_std.
 * Flagged if |Z-score| > threshold (default 2.5).
 */
export function detectAnomaliesZScore(
  data: DataPoint[],
  threshold = 2.5
): AnomalyResult[] {
  // Sort data by date to ensure proper rolling calculation
  const sorted = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  const anomalies: AnomalyResult[] = []

  // Group by metric and segment_value to compute group-specific rolling statistics
  const groups: Record<string, DataPoint[]> = {}
  for (const row of sorted) {
    const key = `${row.metric_name}::${row.segment_value}`
    if (!groups[key]) groups[key] = []
    groups[key].push(row)
  }

  for (const key of Object.keys(groups)) {
    const points = groups[key]
    const N = points.length
    const [metric_name, segment_value] = key.split('::')

    for (let i = 0; i < N; i++) {
      // 30-day centered window (15 days before, 15 days after)
      const start = Math.max(0, i - 15)
      const end = Math.min(N - 1, i + 15)
      const windowPoints = points.slice(start, end + 1)
      const windowValues = windowPoints.map(p => p.value)

      const mean = windowValues.reduce((sum, v) => sum + v, 0) / windowValues.length
      
      // Calculate standard deviation
      const variance = windowValues.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / windowValues.length
      const std = Math.sqrt(variance)

      const currentValue = points[i].value
      const z = std > 0 ? (currentValue - mean) / std : 0

      if (Math.abs(z) > threshold) {
        const severity = Math.abs(z) > threshold * 1.5 ? 'red' : 'amber'
        anomalies.push({
          date: points[i].date,
          metric_name,
          segment_value,
          value: currentValue,
          expectedValue: Math.round(mean * 100) / 100,
          score: Math.round(z * 100) / 100,
          method: 'zscore',
          severity,
        })
      }
    }
  }

  return anomalies
}

/**
 * Detects anomalies using the Interquartile Range (IQR) method.
 * Flagged if value is outside [Q1 - 1.5*IQR, Q3 + 1.5*IQR].
 */
export function detectAnomaliesIQR(data: DataPoint[]): AnomalyResult[] {
  const anomalies: AnomalyResult[] = []
  
  // Group by metric and segment_value to calculate separate IQR thresholds
  const groups: Record<string, DataPoint[]> = {}
  for (const row of data) {
    const key = `${row.metric_name}::${row.segment_value}`
    if (!groups[key]) groups[key] = []
    groups[key].push(row)
  }

  for (const key of Object.keys(groups)) {
    const points = groups[key]
    if (points.length < 4) continue // IQR needs sufficient data

    const [metric_name, segment_value] = key.split('::')
    const values = points.map(p => p.value).sort((a, b) => a - b)
    
    const q25 = getPercentile(values, 0.25)
    const q75 = getPercentile(values, 0.75)
    const iqr = q75 - q25
    
    const lowerBound = q25 - 1.5 * iqr
    const upperBound = q75 + 1.5 * iqr
    const criticalLowerBound = q25 - 3.0 * iqr
    const criticalUpperBound = q75 + 3.0 * iqr

    const mean = values.reduce((sum, v) => sum + v, 0) / values.length

    for (const p of points) {
      if (p.value < lowerBound || p.value > upperBound) {
        const isCritical = p.value < criticalLowerBound || p.value > criticalUpperBound
        const severity = isCritical ? 'red' : 'amber'
        const expected = Math.round(mean * 100) / 100
        
        // Score represents how many IQR lengths the point is away from the median
        const median = getPercentile(values, 0.5)
        const distance = iqr > 0 ? (p.value - median) / iqr : 0

        anomalies.push({
          date: p.date,
          metric_name,
          segment_value,
          value: p.value,
          expectedValue: expected,
          score: Math.round(distance * 100) / 100,
          method: 'iqr',
          severity,
        })
      }
    }
  }

  return anomalies
}

function getPercentile(sortedValues: number[], percentile: number): number {
  const index = (sortedValues.length - 1) * percentile
  const lower = Math.floor(index)
  const upper = Math.ceil(index)
  const weight = index - lower
  return sortedValues[lower] * (1 - weight) + sortedValues[upper] * weight
}
