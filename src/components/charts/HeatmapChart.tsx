import React from 'react'
import { formatValue } from '../../utils/formatters'
import type { FormatType } from '../../../config/metrics.config'

export interface HeatmapPoint {
  segmentValue: string
  dateLabel: string // e.g. "Jan 24" or date string
  value: number
}

export interface HeatmapChartProps {
  data: HeatmapPoint[]
  format?: FormatType
}

export const HeatmapChart: React.FC<HeatmapChartProps> = ({
  data,
  format = 'number',
}) => {
  // Extract unique columns (dateLabels) and rows (segmentValues)
  const columns = Array.from(new Set(data.map(d => d.dateLabel))).sort((a, b) => {
    // Sort chronologically if labels are like YYYY-MM
    return a.localeCompare(b)
  })
  
  const rows = Array.from(new Set(data.map(d => d.segmentValue))).sort()

  const values = data.map(d => d.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  // Color interpolator (brand purple shade depending on value strength)
  const getBackgroundColor = (value: number) => {
    const intensity = (value - min) / range // 0 to 1
    // Return brand color with matching opacity
    return `rgba(109, 40, 217, ${0.1 + intensity * 0.85})`
  }

  const getTextColor = (value: number) => {
    const intensity = (value - min) / range
    return intensity > 0.5 ? 'text-white' : 'text-light-textPrimary dark:text-dark-textPrimary'
  }

  // Find a specific cell value
  const getCellValue = (row: string, col: string) => {
    const pt = data.find(d => d.segmentValue === row && d.dateLabel === col)
    return pt ? pt.value : null
  }

  // If no data
  if (data.length === 0) return null

  return (
    <div className="w-full overflow-x-auto min-h-[250px] flex flex-col justify-center py-2">
      <div className="min-w-[600px] border-collapse text-xs">
        {/* Header (Columns) */}
        <div className="flex border-b border-light-border dark:border-dark-border pb-2 mb-2 font-bold text-neutral dark:text-neutral/80">
          <div className="w-[120px] shrink-0 text-left">Segment</div>
          {columns.map(col => {
            // Format column label if it is YYYY-MM
            let displayCol = col
            if (/^\d{4}-\d{2}$/.test(col)) {
              const [y, m] = col.split('-')
              const d = new Date(Number(y), Number(m) - 1, 1)
              displayCol = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
            }
            return (
              <div key={col} className="flex-1 text-center truncate px-1">
                {displayCol}
              </div>
            )
          })}
        </div>

        {/* Rows */}
        <div className="space-y-1.5">
          {rows.map(row => (
            <div key={row} className="flex items-center">
              {/* Row Header */}
              <div className="w-[120px] shrink-0 font-semibold text-light-textPrimary dark:text-dark-textPrimary text-left truncate pr-2">
                {row}
              </div>
              
              {/* Grid cells */}
              <div className="flex flex-1 items-center gap-1.5 h-10">
                {columns.map(col => {
                  const val = getCellValue(row, col)
                  const bg = val !== null ? getBackgroundColor(val) : 'transparent'
                  const txt = val !== null ? getTextColor(val) : 'text-neutral'

                  return (
                    <div
                      key={col}
                      className={`flex-1 flex items-center justify-center h-full rounded transition-all duration-200 hover:scale-[1.03] shadow-sm relative group border border-light-border/25 dark:border-dark-border/20 ${txt}`}
                      style={{ backgroundColor: bg }}
                    >
                      <span className="font-mono font-bold">
                        {val !== null ? formatValue(val, format, true) : '—'}
                      </span>

                      {/* Tooltip on hover */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 hidden group-hover:block bg-dark-card text-white text-[10px] rounded px-2 py-1 shadow-lg z-10 whitespace-nowrap pointer-events-none border border-dark-border">
                        <span className="font-semibold block">{row}</span>
                        <span>{col}: <span className="font-mono font-bold">{val !== null ? formatValue(val, format) : 'N/A'}</span></span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
