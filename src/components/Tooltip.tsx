import React from 'react'
import { METRICS } from '../../config/metrics.config'
import { formatValue } from '../utils/formatters'

export interface TooltipPayloadItem {
  name: string
  value: number
  color?: string
  fill?: string
  payload?: Record<string, unknown>
}

export interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayloadItem[]
  label?: string
  granularity?: 'daily' | 'weekly' | 'monthly'
}

export const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
}) => {
  if (!active || !payload || payload.length === 0) return null

  // Format label (usually the date)
  const formattedDate = label
    ? new Date(label).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : ''

  return (
    <div className="bg-dark-card border border-dark-border rounded px-3 py-2.5 shadow-lg text-xs text-white max-w-[250px] pointer-events-none">
      {formattedDate && (
        <div className="font-semibold border-b border-dark-border pb-1.5 mb-1.5">
          {formattedDate}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((item, index) => {
          const config = METRICS[item.name as keyof typeof METRICS] || {
            label: item.name,
            format: 'number',
          }
          const isTarget = item.name.toLowerCase().includes('target')
          const valueColor = isTarget ? '#9CA3AF' : item.color || item.fill

          return (
            <div key={index} className="flex justify-between items-center gap-4">
              <span className="flex items-center gap-1.5 text-neutral-300">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: valueColor }}
                />
                {isTarget ? 'Target' : config.label}
              </span>
              <span className="font-mono font-bold">
                {formatValue(item.value, config.format)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
