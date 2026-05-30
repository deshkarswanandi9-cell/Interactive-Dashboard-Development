import React from 'react'
import { formatNumber } from '../../utils/formatters'

export interface FunnelStage {
  stage: string
  value: number
  pct: number // percent of previous or first stage
}

export interface FunnelChartProps {
  data: FunnelStage[]
}

export const FunnelChart: React.FC<FunnelChartProps> = ({ data }) => {
  if (data.length === 0) return null

  // We determine widths relative to the first stage (100% width)
  const maxVal = data[0].value || 1

  return (
    <div className="flex flex-col gap-4 py-4 w-full h-full justify-center">
      {data.map((stage, index) => {
        const widthPct = Math.max(25, (stage.value / maxVal) * 100) // min 25% for text readability
        
        // Define colors per stage for a beautiful purple-to-blue gradient effect
        const stageColors = [
          'from-brand-600 to-brand-500',
          'from-brand-500 to-blue-500',
          'from-blue-500 to-cyan-500',
        ]
        const gradient = stageColors[index % stageColors.length]

        return (
          <div key={stage.stage} className="flex flex-col gap-1 w-full animate-fade-in" style={{ animationDelay: `${index * 80}ms` }}>
            {/* Stage Info */}
            <div className="flex justify-between text-xs font-semibold text-light-textPrimary dark:text-dark-textPrimary px-1">
              <span>{stage.stage}</span>
              <span className="font-mono">
                {formatNumber(stage.value)}
                {index > 0 && <span className="text-[10px] text-neutral dark:text-neutral/80 ml-1.5">({stage.pct}% conversion)</span>}
              </span>
            </div>

            {/* Funnel Block */}
            <div className="w-full bg-neutral-100 dark:bg-dark-bg h-8 rounded-md overflow-hidden relative border border-light-border/25 dark:border-dark-border/20">
              <div
                className={`h-full bg-gradient-to-r ${gradient} rounded-r-md transition-all duration-500 flex items-center justify-end px-3 shadow-inner`}
                style={{ width: `${widthPct}%` }}
              >
                <span className="text-[10px] font-bold text-white font-mono drop-shadow">
                  {Math.round((stage.value / maxVal) * 100)}% of total
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
