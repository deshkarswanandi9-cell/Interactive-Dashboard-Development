import React from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import { formatValue } from '../../utils/formatters'
import { CHART_COLORS } from '../../../config/metrics.config'

export interface DonutChartProps {
  data: { name: string; value: number }[]
  format?: 'currency' | 'number' | 'percent' | 'score'
  onSliceClick?: (name: string) => void
}

export interface CustomPieTooltipProps {
  active?: boolean
  payload?: { name: string; value: number; payload: { name: string; value: number } }[]
  total: number
  format: 'currency' | 'number' | 'percent' | 'score'
}

export const CustomPieTooltip: React.FC<CustomPieTooltipProps> = ({
  active,
  payload,
  total,
  format,
}) => {
  if (!active || !payload || payload.length === 0) return null
  const item = payload[0].payload
  const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0'

  return (
    <div className="bg-dark-card border border-dark-border rounded px-3 py-2 shadow-lg text-xs text-white pointer-events-none">
      <span className="font-semibold block mb-0.5">{item.name}</span>
      <div className="flex justify-between gap-4">
        <span className="text-neutral-300">Value:</span>
        <span className="font-mono font-bold">{formatValue(item.value, format)}</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-neutral-300">Share:</span>
        <span className="font-mono font-bold text-brand-300">{percent}%</span>
      </div>
    </div>
  )
}

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  format = 'number',
  onSliceClick,
}) => {
  const total = data.reduce((sum, item) => sum + item.value, 0)

  const handleSliceClick = (entry: { name: string; value: number }) => {
    if (onSliceClick && entry && entry.name) {
      onSliceClick(entry.name)
    }
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius="60%"
          outerRadius="80%"
          paddingAngle={3}
          dataKey="value"
          cursor={onSliceClick ? 'pointer' : 'default'}
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={CHART_COLORS[index % CHART_COLORS.length]}
              onClick={() => handleSliceClick(entry)}
              className="transition-opacity hover:opacity-85 focus:outline-none"
            />
          ))}
        </Pie>
        <Tooltip content={<CustomPieTooltip total={total} format={format} />} />
        <Legend
          verticalAlign="bottom"
          height={36}
          iconType="circle"
          wrapperStyle={{ fontSize: '11px', fontWeight: 600 }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
