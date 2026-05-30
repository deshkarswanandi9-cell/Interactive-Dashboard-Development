import React from 'react'
import type { MetricId } from '../../config/metrics.config'
import { METRICS } from '../../config/metrics.config'
import { formatValue, getRagStatus, getTrendDirection } from '../utils/formatters'
import { RAG_COLORS } from '../../config/theme.config'
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react'

export interface KPICardProps {
  metricId: MetricId
  currentValue: number
  priorValue: number
  targetValue: number
  sparklineData: number[] // 14 days of values
  onClick?: () => void
}

export const KPICard: React.FC<KPICardProps> = ({
  metricId,
  currentValue,
  priorValue,
  targetValue,
  sparklineData,
  onClick,
}) => {
  const config = METRICS[metricId]
  if (!config) return null

  const rag = getRagStatus(
    currentValue,
    targetValue,
    config.warningPct,
    config.criticalPct,
    config.higherIsBetter
  )

  const trend = getTrendDirection(currentValue, priorValue)
  const pctChange = priorValue !== 0 ? ((currentValue - priorValue) / Math.abs(priorValue)) * 100 : 0

  // Colors mapping
  const ragColor =
    rag === 'green' ? RAG_COLORS.green : rag === 'amber' ? RAG_COLORS.amber : RAG_COLORS.red

  const ragBg =
    rag === 'green' ? RAG_COLORS.greenBg : rag === 'amber' ? RAG_COLORS.amberBg : RAG_COLORS.redBg

  // SVG Sparkline path calculation
  const getSparklinePath = (points: number[]) => {
    if (points.length < 2) return ''
    const width = 80
    const height = 24
    const min = Math.min(...points)
    const max = Math.max(...points)
    const range = max - min || 1

    return points
      .map((val, index) => {
        const x = (index / (points.length - 1)) * width
        const y = height - ((val - min) / range) * height
        return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
      })
      .join(' ')
  }

  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col justify-between w-full h-[128px] p-4 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card shadow-card hover:shadow-card-hover hover:border-brand/40 hover:-translate-y-0.5 transition-all duration-300 text-left outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-dark-bg overflow-hidden"
      aria-label={`${config.label}: current value ${formatValue(currentValue, config.format)}, target ${formatValue(targetValue, config.format)}, ${pctChange.toFixed(1)}% change compared to last period.`}
    >
      <div
        className="absolute top-0 left-0 right-0 h-0.5 opacity-80 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: ragColor }}
      />

      {/* Top row: Icon + RAG Dot & Title, Trend Badge */}
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-1.5">
          <span className="text-lg" role="img" aria-hidden="true">
            {config.icon}
          </span>
          <span className="text-xs font-medium text-neutral dark:text-neutral/80 uppercase tracking-wider">
            {config.shortLabel}
          </span>
          <span
            className="w-2 h-2 rounded-full animate-pulse-dot"
            style={{ backgroundColor: ragColor }}
            title={`Status: ${rag.toUpperCase()}`}
          />
        </div>

        {/* Trend Badge */}
        <div
          className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold"
          style={{ backgroundColor: ragBg, color: ragColor }}
        >
          {trend === 'up' && <ArrowUpRight className="w-3 h-3" />}
          {trend === 'down' && <ArrowDownRight className="w-3 h-3" />}
          {trend === 'flat' && <Minus className="w-3 h-3" />}
          <span>{Math.abs(pctChange).toFixed(1)}%</span>
        </div>
      </div>

      {/* Middle row: Large KPI Value */}
      <div className="flex items-baseline justify-between w-full mt-1">
        <span className="font-mono text-kpi text-light-textPrimary dark:text-dark-textPrimary">
          {formatValue(currentValue, config.format, true)}
        </span>

        {/* Sparkline (bottom right inside the tile) */}
        {sparklineData.length > 0 && (
          <div className="w-[80px] h-[24px] self-end opacity-80 group-hover:opacity-100 transition-opacity">
            <svg width="80" height="24" viewBox="0 0 80 24" className="overflow-visible">
              <path
                d={getSparklinePath(sparklineData)}
                fill="none"
                stroke={ragColor}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Bottom row: Label / target info */}
      <div className="flex justify-between items-center w-full mt-1 text-[10px] text-neutral dark:text-neutral/80">
        <span>Target: {formatValue(targetValue, config.format, true)}</span>
        <span className="font-medium">
          {pctChange >= 0 ? '+' : ''}
          {pctChange.toFixed(1)}% vs prior
        </span>
      </div>
    </button>
  )
}
