import { describe, test, expect } from 'vitest'
import { detectAnomaliesZScore, detectAnomaliesIQR } from '../utils/anomalyDetect'
import type { DataPoint } from '../utils/anomalyDetect'

describe('anomalyDetect utility tests', () => {
  test('detectAnomaliesZScore flags major outliers', () => {
    // Construct series of 30 items with steady values and one massive spike
    const series: DataPoint[] = []
    for (let i = 1; i <= 31; i++) {
      const dateStr = `2024-01-${i < 10 ? '0' + i : i}`
      series.push({
        date: dateStr,
        metric_name: 'revenue',
        value: i === 15 ? 1000 : 100, // Spike at index 14 (15th item)
        target: 100,
        segment: 'region',
        segment_value: 'Americas',
      })
    }

    const anomalies = detectAnomaliesZScore(series, 2.5)
    expect(anomalies.length).toBeGreaterThan(0)
    
    // The flagged point must be our spike on the 15th
    const spikeAnom = anomalies.find(a => a.date === '2024-01-15')
    expect(spikeAnom).toBeDefined()
    expect(spikeAnom?.value).toBe(1000)
  })

  test('detectAnomaliesIQR flags points outside threshold limits', () => {
    const series: DataPoint[] = []
    for (let i = 1; i <= 10; i++) {
      series.push({
        date: `2024-01-0${i}`,
        metric_name: 'dau',
        value: i === 5 ? 500 : 100, // outlier
        target: 100,
        segment: 'product',
        segment_value: 'Web App',
      })
    }

    const anomalies = detectAnomaliesIQR(series)
    expect(anomalies.length).toBeGreaterThan(0)
    const match = anomalies.find(a => a.date === '2024-01-05')
    expect(match).toBeDefined()
  })
})
