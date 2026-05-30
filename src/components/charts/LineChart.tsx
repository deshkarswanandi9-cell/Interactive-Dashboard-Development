import React from 'react'
import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Dot,
} from 'recharts'
import { METRICS } from '../../../config/metrics.config'
import type { MetricId } from '../../../config/metrics.config'
import { formatValue, formatAxisDate } from '../../utils/formatters'
import { CustomTooltip } from '../Tooltip'
import type { DataPoint } from '../../utils/anomalyDetect'
import type { EventAnnotation } from '../../hooks/useMetrics'

export interface LineChartProps {
  data: DataPoint[]
  metrics: MetricId[]
  granularity: 'daily' | 'weekly' | 'monthly'
  showTargets?: boolean
  showEvents?: boolean
  events?: EventAnnotation[]
  rollingAvgWindow?: number // if set, shows moving average
  showYoY?: boolean
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  metrics,
  granularity,
  showTargets = true,
  showEvents = true,
  events = [],
  rollingAvgWindow = 0,
  showYoY = false,
}) => {
  // 1. Pivot the timeseries data by date so Recharts can consume it in a single list:
  // [{ date: '2024-01-01', revenue: 45000, revenueTarget: 50000, dau: 12000, ... }]
  const dates = Array.from(new Set(data.map((d) => d.date))).sort()

  const chartData = dates.map((date) => {
    const row: Record<string, string | number | boolean | undefined> = { date }
    const datePoints = data.filter((d) => d.date === date)

    for (const mId of metrics) {
      const pt = datePoints.find((d) => d.metric_name === mId)
      if (pt) {
        row[mId] = pt.value
        row[`${mId}Target`] = pt.target
        row[`${mId}IsAnomaly`] = pt.is_anomaly

        // Compute YoY ghost value (simulated target or value fallback)
        if (showYoY && pt.yoy_change_pct !== undefined) {
          // historical = value / (1 + yoy/100)
          const yoyVal = pt.value / (1 + pt.yoy_change_pct / 100)
          row[`${mId}YoY`] = Math.round(yoyVal * 100) / 100
        }

        // Rolling average (will be added after pivoting)
      }
    }
    return row
  })

  // 2. Add rolling average calculations if requested
  if (rollingAvgWindow > 1 && metrics.length > 0) {
    const primaryMetric = metrics[0]
    for (let i = 0; i < chartData.length; i++) {
      const start = Math.max(0, i - rollingAvgWindow + 1)
      const slice = chartData.slice(start, i + 1).map((r) => r[primaryMetric]).filter((v): v is number => typeof v === 'number')
      const sum = slice.reduce((a, b) => a + b, 0)
      chartData[i][`${primaryMetric}Rolling`] = slice.length > 0 ? Math.round((sum / slice.length) * 100) / 100 : 0
    }
  }

  // Filter events that fall in our date range and impact these metrics
  const activeEvents = showEvents
    ? events.filter((e) => {
        const dateInBounds = e.date >= dates[0] && e.date <= dates[dates.length - 1]
        const affectsSelectedMetric = e.affects.split(',').some((m) => metrics.includes(m as MetricId))
        return dateInBounds && affectsSelectedMetric
      })
    : []

  interface AnomalyDotProps {
    cx?: number
    cy?: number
    payload?: Record<string, string | number | boolean | undefined>
    dataKey?: string | number | ((obj: unknown) => unknown)
  }

  // Renders outlier dots differently
  const renderAnomalyDot = (props: AnomalyDotProps) => {
    const { cx, cy, payload, dataKey } = props
    if (payload && dataKey && payload[`${dataKey}IsAnomaly`]) {
      return (
        <circle
          cx={cx}
          cy={cy}
          r={6}
          fill="#DC2626"
          stroke="#FFFFFF"
          strokeWidth={2}
          className="animate-pulse"
        />
      )
    }
    return <Dot cx={props.cx} cy={props.cy} r={3} />
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsLineChart data={chartData} margin={{ top: 15, right: 15, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:stroke-dark-border" />
        <XAxis
          dataKey="date"
          tickFormatter={(tick) => formatAxisDate(tick, granularity)}
          stroke="#9CA3AF"
          fontSize={11}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#9CA3AF"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => {
            if (metrics.length === 1) {
              return formatValue(v, METRICS[metrics[0]].format, true)
            }
            return v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v
          }}
        />
        <Tooltip content={<CustomTooltip granularity={granularity} />} />
        <Legend
          verticalAlign="top"
          height={36}
          iconType="circle"
          wrapperStyle={{ fontSize: '11px', fontWeight: 600 }}
        />

        {/* Event annotation reference lines */}
        {activeEvents.map((evt) => (
          <ReferenceLine
            key={evt.event_id}
            x={evt.date}
            stroke={evt.impact === 'positive' ? '#059669' : evt.impact === 'negative' ? '#DC2626' : '#9CA3AF'}
            strokeDasharray="4 4"
            strokeWidth={1.5}
            label={{
              value: evt.label,
              position: 'insideTopLeft',
              fill: '#6B7280',
              fontSize: 10,
              fontWeight: 700,
            }}
          />
        ))}

        {/* Line for each active metric */}
        {metrics.map((mId) => {
          const config = METRICS[mId]
          if (!config) return null
          return (
            <React.Fragment key={mId}>
              {/* Main value series */}
              <Line
                type="monotone"
                dataKey={mId}
                name={config.label}
                stroke={config.colorHex}
                strokeWidth={2}
                dot={renderAnomalyDot}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />

              {/* Target line */}
              {showTargets && (
                <Line
                  type="monotone"
                  dataKey={`${mId}Target`}
                  name={`${config.shortLabel} Target`}
                  stroke={config.colorHex}
                  strokeDasharray="5 5"
                  strokeWidth={1}
                  dot={false}
                  opacity={0.5}
                />
              )}

              {/* YoY Comparison Ghost Line */}
              {showYoY && (
                <Line
                  type="monotone"
                  dataKey={`${mId}YoY`}
                  name={`${config.shortLabel} YoY`}
                  stroke={config.colorHex}
                  strokeWidth={1.5}
                  dot={false}
                  opacity={0.3}
                />
              )}

              {/* Rolling Average Overlay */}
              {rollingAvgWindow > 1 && chartData[0]?.[`${mId}Rolling`] !== undefined && (
                <Line
                  type="monotone"
                  dataKey={`${mId}Rolling`}
                  name={`${config.shortLabel} Rolling Avg`}
                  stroke="#8B5CF6"
                  strokeWidth={1.5}
                  dot={false}
                />
              )}
            </React.Fragment>
          )
        })}
      </RechartsLineChart>
    </ResponsiveContainer>
  )
}
