import React from 'react'
import {
  ResponsiveContainer,
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { METRICS } from '../../../config/metrics.config'
import type { MetricId } from '../../../config/metrics.config'
import { formatValue, formatAxisDate } from '../../utils/formatters'
import { CustomTooltip } from '../Tooltip'

export interface AreaPoint {
  date: string
  deviation: number
  value: number
  target: number
  metric_name: string
}

export interface AreaChartProps {
  data: AreaPoint[] // [{ date: string, value: number, target: number, deviation: number }]
  dataKey: string // name of the field to plot
  metricId: MetricId
  granularity?: 'daily' | 'weekly' | 'monthly'
  color?: string
}

export const AreaChart: React.FC<AreaChartProps> = ({
  data,
  dataKey,
  metricId,
  granularity = 'daily',
  color,
}) => {
  const config = METRICS[metricId]
  if (!config) return null

  const fillHex = color || config.colorHex

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsAreaChart data={data} margin={{ top: 10, right: 15, left: 10, bottom: 5 }}>
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={fillHex} stopOpacity={0.4} />
            <stop offset="95%" stopColor={fillHex} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        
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
          tickFormatter={(v) => formatValue(v, config.format, true)}
        />
        
        <Tooltip content={<CustomTooltip />} />
        
        <Area
          type="monotone"
          dataKey={dataKey}
          name={config.label}
          stroke={fillHex}
          strokeWidth={2}
          fill="url(#areaGradient)"
        />
      </RechartsAreaChart>
    </ResponsiveContainer>
  )
}
