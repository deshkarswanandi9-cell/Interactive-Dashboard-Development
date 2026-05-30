import React from 'react'
import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts'
import { METRICS } from '../../../config/metrics.config'
import type { MetricId } from '../../../config/metrics.config'
import { formatValue } from '../../utils/formatters'
import { CustomTooltip } from '../Tooltip'

export interface BarChartProps {
  data: Record<string, string | number>[] // array of shapes e.g. { name: 'Americas', revenue: 42000, target: 45000 }
  dataKeys: string[] // data series keys (e.g. ['revenue', 'target'] or segment_values)
  xAxisKey: string // name of xAxis column (e.g. 'name' or 'date')
  layout?: 'horizontal' | 'vertical'
  stacked?: boolean
  colors?: string[]
  onBarClick?: (name: string) => void
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  dataKeys,
  xAxisKey,
  layout = 'horizontal',
  stacked = false,
  colors,
  onBarClick,
}) => {
  const isVertical = layout === 'vertical'

  const handleCellClick = (entry: Record<string, string | number>) => {
    const label = entry[xAxisKey]
    if (onBarClick && label != null && label !== '') {
      onBarClick(String(label))
    }
  }

  // Get color for data index
  const getColor = (index: number, key: string) => {
    if (colors && colors[index]) return colors[index]
    const metricConfig = METRICS[key as MetricId]
    if (metricConfig) return metricConfig.colorHex
    
    // Fallback sequence colors
    const defaultSeq = ['#6D28D9', '#059669', '#D97706', '#0EA5E9', '#F43F5E']
    return defaultSeq[index % defaultSeq.length]
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsBarChart
        data={data}
        layout={layout}
        margin={{ top: 10, right: 15, left: 10, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:stroke-dark-border" />
        
        {isVertical ? (
          <>
            <XAxis
              type="number"
              stroke="#9CA3AF"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => {
                const primaryKey = dataKeys[0] as MetricId
                const fmt = METRICS[primaryKey]?.format || 'number'
                return formatValue(v, fmt, true)
              }}
            />
            <YAxis
              type="category"
              dataKey={xAxisKey}
              stroke="#9CA3AF"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              width={90}
            />
          </>
        ) : (
          <>
            <XAxis
              dataKey={xAxisKey}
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
                const primaryKey = dataKeys[0] as MetricId
                const fmt = METRICS[primaryKey]?.format || 'number'
                return formatValue(v, fmt, true)
              }}
            />
          </>
        )}

        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }} />
        
        {dataKeys.length > 1 && (
          <Legend
            verticalAlign="top"
            height={36}
            iconType="rect"
            wrapperStyle={{ fontSize: '11px', fontWeight: 600 }}
          />
        )}

        {dataKeys.map((key, index) => {
          const config = METRICS[key as MetricId]
          const label = config ? config.label : key
          const color = getColor(index, key)

          return (
            <Bar
              key={key}
              dataKey={key}
              name={label}
              fill={color}
              stackId={stacked ? 'stack' : undefined}
              radius={isVertical ? [0, 4, 4, 0] : [4, 4, 0, 0]}
              cursor={onBarClick ? 'pointer' : 'default'}
            >
              {data.map((entry, idx) => (
                <Cell
                  key={`cell-${idx}`}
                  onClick={() => handleCellClick(entry)}
                  className="transition-opacity hover:opacity-85"
                />
              ))}
            </Bar>
          )
        })}
      </RechartsBarChart>
    </ResponsiveContainer>
  )
}
