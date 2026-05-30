import React from 'react'
import {
  ResponsiveContainer,
  ScatterChart as RechartsScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  Label,
  Cell,
} from 'recharts'
import { METRICS } from '../../../config/metrics.config'
import type { MetricId } from '../../../config/metrics.config'
import { formatValue } from '../../utils/formatters'
import { CHART_COLORS } from '../../../config/metrics.config'

export interface ScatterPoint {
  name: string // e.g. "APAC"
  xValue: number
  yValue: number
  zValue: number // controls bubble size
}

export interface ScatterChartProps {
  data: ScatterPoint[]
  xMetric: MetricId
  yMetric: MetricId
  zMetric: MetricId
}

export interface CustomScatterTooltipProps {
  active?: boolean
  payload?: {
    payload: {
      name: string
      xValue: number
      yValue: number
      zValue: number
    }
  }[]
  xConfig: typeof METRICS[MetricId]
  yConfig: typeof METRICS[MetricId]
  zConfig: typeof METRICS[MetricId]
}

export const CustomScatterTooltip: React.FC<CustomScatterTooltipProps> = ({
  active,
  payload,
  xConfig,
  yConfig,
  zConfig,
}) => {
  if (!active || !payload || payload.length === 0) return null
  const pt = payload[0].payload

  return (
    <div className="bg-dark-card border border-dark-border rounded px-3 py-2.5 shadow-lg text-xs text-white pointer-events-none">
      <span className="font-semibold block border-b border-dark-border pb-1 mb-1.5">{pt.name}</span>
      <div className="space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-neutral-300">{xConfig.shortLabel}:</span>
          <span className="font-mono font-bold">{formatValue(pt.xValue, xConfig.format)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-neutral-300">{yConfig.shortLabel}:</span>
          <span className="font-mono font-bold">{formatValue(pt.yValue, yConfig.format)}</span>
        </div>
        <div className="flex justify-between gap-4 border-t border-dark-border/40 pt-1 mt-1">
          <span className="text-neutral-300">{zConfig.shortLabel} (Size):</span>
          <span className="font-mono font-bold text-brand-300">{formatValue(pt.zValue, zConfig.format)}</span>
        </div>
      </div>
    </div>
  )
}

export const ScatterChart: React.FC<ScatterChartProps> = ({
  data,
  xMetric,
  yMetric,
  zMetric,
}) => {
  const xConfig = METRICS[xMetric]
  const yConfig = METRICS[yMetric]
  const zConfig = METRICS[zMetric]

  if (!xConfig || !yConfig || !zConfig) return null

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsScatterChart margin={{ top: 15, right: 15, left: 10, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:stroke-dark-border" />
        <XAxis
          type="number"
          dataKey="xValue"
          name={xConfig.shortLabel}
          stroke="#9CA3AF"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatValue(v, xConfig.format, true)}
        >
          <Label
            value={xConfig.label}
            offset={-10}
            position="insideBottom"
            style={{ fontSize: '11px', fill: '#9CA3AF', fontWeight: 600 }}
          />
        </XAxis>
        <YAxis
          type="number"
          dataKey="yValue"
          name={yConfig.shortLabel}
          stroke="#9CA3AF"
          fontSize={11}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatValue(v, yConfig.format, true)}
        >
          <Label
            value={yConfig.label}
            angle={-90}
            position="insideLeft"
            offset={5}
            style={{ fontSize: '11px', fill: '#9CA3AF', fontWeight: 600, textAnchor: 'middle' }}
          />
        </YAxis>
        {/* Z axis specifies bubble radius min/max */}
        <ZAxis dataKey="zValue" range={[60, 400]} name={zConfig.shortLabel} />
        
        <Tooltip content={<CustomScatterTooltip xConfig={xConfig} yConfig={yConfig} zConfig={zConfig} />} cursor={{ strokeDasharray: '3 3' }} />
        
        <Scatter name="Segments" data={data}>
          {data.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={CHART_COLORS[index % CHART_COLORS.length]}
              className="opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
            />
          ))}
        </Scatter>
      </RechartsScatterChart>
    </ResponsiveContainer>
  )
}
