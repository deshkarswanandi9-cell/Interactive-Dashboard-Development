import React from 'react'
import { Calendar } from 'lucide-react'

export interface DateRangePickerProps {
  startDate: string
  endDate: string
  onChange: (start: string, end: string) => void
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  onChange,
}) => {
  const handlePreset = (preset: string) => {
    // Dataset ends on 2025-12-31. Let's make presets relative to 2025-12-31 for the synthetic data.
    const baseDate = new Date('2025-12-31')
    let start = new Date(baseDate)

    switch (preset) {
      case '7D':
        start.setDate(baseDate.getDate() - 7)
        break
      case '30D':
        start.setDate(baseDate.getDate() - 30)
        break
      case '90D':
        start.setDate(baseDate.getDate() - 90)
        break
      case '6M':
        start.setMonth(baseDate.getMonth() - 6)
        break
      case '1Y':
        start.setFullYear(baseDate.getFullYear() - 1)
        break
      case 'YTD':
        start = new Date(`${baseDate.getFullYear()}-01-01`)
        break
      default:
        break
    }

    const startStr = start.toISOString().slice(0, 10)
    const endStr = baseDate.toISOString().slice(0, 10)
    onChange(startStr, endStr)
  }

  return (
    <div className="flex flex-col md:flex-row gap-2 items-start md:items-center">
      {/* Date Range Inputs */}
      <div className="flex items-center gap-1 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded px-2.5 py-1.5 shadow-sm text-sm">
        <Calendar className="w-4 h-4 text-neutral dark:text-neutral/80" />
        <input
          type="date"
          value={startDate}
          min="2024-01-01"
          max="2025-12-31"
          onChange={(e) => onChange(e.target.value, endDate)}
          className="bg-transparent border-none text-light-textPrimary dark:text-dark-textPrimary focus:outline-none cursor-pointer max-w-[110px]"
          aria-label="Start Date"
        />
        <span className="text-neutral mx-1">—</span>
        <input
          type="date"
          value={endDate}
          min="2024-01-01"
          max="2025-12-31"
          onChange={(e) => onChange(startDate, e.target.value)}
          className="bg-transparent border-none text-light-textPrimary dark:text-dark-textPrimary focus:outline-none cursor-pointer max-w-[110px]"
          aria-label="End Date"
        />
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap gap-1">
        {['7D', '30D', '90D', '6M', '1Y', 'YTD'].map((preset) => {
          // Check if current values match this preset (calculated relative to 2025-12-31)
          const baseDate = new Date('2025-12-31')
          let start = new Date(baseDate)
          if (preset === '7D') start.setDate(baseDate.getDate() - 7)
          else if (preset === '30D') start.setDate(baseDate.getDate() - 30)
          else if (preset === '90D') start.setDate(baseDate.getDate() - 90)
          else if (preset === '6M') start.setMonth(baseDate.getMonth() - 6)
          else if (preset === '1Y') start.setFullYear(baseDate.getFullYear() - 1)
          else if (preset === 'YTD') start = new Date('2025-01-01')
          
          const startStr = start.toISOString().slice(0, 10)
          const endStr = '2025-12-31'
          const isActive = startDate === startStr && endDate === endStr

          return (
            <button
              key={preset}
              onClick={() => handlePreset(preset)}
              className={`px-2 py-1.5 text-xs font-semibold rounded transition-colors ${
                isActive
                  ? 'bg-brand text-white'
                  : 'bg-white dark:bg-dark-card text-neutral dark:text-neutral/80 hover:bg-neutral-50 dark:hover:bg-dark-border border border-light-border dark:border-dark-border'
              }`}
            >
              {preset}
            </button>
          )
        })}
      </div>
    </div>
  )
}
