import { describe, test, expect } from 'vitest'
import { aggregateValue, calculateMovingAverage } from '../utils/dataTransform'
import type { DataPoint } from '../utils/anomalyDetect'

describe('dataTransform utility tests', () => {
  const samplePoints: DataPoint[] = [
    { date: '2024-01-01', metric_name: 'revenue', value: 100, target: 120, segment: 'region', segment_value: 'Americas' },
    { date: '2024-01-01', metric_name: 'revenue', value: 200, target: 220, segment: 'region', segment_value: 'APAC' },
    { date: '2024-01-02', metric_name: 'revenue', value: 150, target: 170, segment: 'region', segment_value: 'Americas' },
  ]

  test('aggregateValue sum for revenue', () => {
    const total = aggregateValue(samplePoints, 'revenue')
    expect(total).toBe(450)
  })

  test('aggregateValue mean for nps', () => {
    const npsPoints: DataPoint[] = [
      { date: '2024-01-01', metric_name: 'nps', value: 30, target: 40, segment: 'region', segment_value: 'Americas' },
      { date: '2024-01-02', metric_name: 'nps', value: 50, target: 40, segment: 'region', segment_value: 'Americas' },
    ]
    const avg = aggregateValue(npsPoints, 'nps')
    expect(avg).toBe(40)
  })

  test('calculateMovingAverage handles standard window sizes', () => {
    const data: DataPoint[] = [
      { date: '2024-01-01', metric_name: 'revenue', value: 10, target: 10, segment: 'all', segment_value: 'All' },
      { date: '2024-01-02', metric_name: 'revenue', value: 20, target: 10, segment: 'all', segment_value: 'All' },
      { date: '2024-01-03', metric_name: 'revenue', value: 30, target: 10, segment: 'all', segment_value: 'All' },
    ]
    const ma = calculateMovingAverage(data, 2)
    // index 0: mean(10) = 10
    // index 1: mean(10, 20) = 15
    // index 2: mean(20, 30) = 25
    expect(ma).toEqual([10, 15, 25])
  })
})
