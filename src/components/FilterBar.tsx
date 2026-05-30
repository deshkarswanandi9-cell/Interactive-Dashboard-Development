import React, { useState, useEffect, useRef } from 'react'
import { RotateCcw, ChevronDown, Check, Columns } from 'lucide-react'
import { DateRangePicker } from './DateRangePicker'
import type { FilterState } from '../hooks/useFilters'
import { METRICS } from '../../config/metrics.config'
import type { MetricId } from '../../config/metrics.config'
import type { DimensionHierarchy } from '../hooks/useMetrics'
import { STRINGS } from '../locale/strings'

export interface FilterBarProps {
  filters: FilterState
  setFilters: (filters: Partial<FilterState>) => void
  resetFilters: () => void
  dimensions: DimensionHierarchy[]
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  setFilters,
  resetFilters,
  dimensions,
}) => {
  const [metricDropdownOpen, setMetricDropdownOpen] = useState(false)
  const [segmentDropdownOpen, setSegmentDropdownOpen] = useState(false)
  
  const metricRef = useRef<HTMLDivElement>(null)
  const segmentRef = useRef<HTMLDivElement>(null)

  // Handle outside click to close dropdowns
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (metricRef.current && !metricRef.current.contains(e.target as Node)) {
        setMetricDropdownOpen(false)
      }
      if (segmentRef.current && !segmentRef.current.contains(e.target as Node)) {
        setSegmentDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  // Organize dimensions by segment type
  const dimensionsGrouped = dimensions.reduce((acc, dim) => {
    if (!acc[dim.segment]) acc[dim.segment] = []
    acc[dim.segment].push(dim)
    return acc
  }, {} as Record<string, DimensionHierarchy[]>)

  const handleMetricToggle = (metricId: MetricId) => {
    const updated = filters.metrics.includes(metricId)
      ? (filters.metrics.length > 1 ? filters.metrics.filter(m => m !== metricId) : [...filters.metrics])
      : [...filters.metrics, metricId]
    setFilters({ metrics: updated })
  }

  const handleSegmentTypeChange = (type: string) => {
    // If switching segment type, clear active values first
    setFilters({
      segmentType: type,
      segmentValues: [],
    })
  }

  const handleSegmentValueToggle = (value: string) => {
    const updated = filters.segmentValues.includes(value)
      ? filters.segmentValues.filter(v => v !== value)
      : [...filters.segmentValues, value]
    setFilters({ segmentValues: updated })
  }

  return (
    <div className="flex flex-col gap-4 p-5 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card shadow-card w-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-section-label text-brand uppercase">Filters</p>
          <h2 className="text-sm font-bold text-light-textPrimary dark:text-dark-textPrimary mt-0.5">
            Refine your view
          </h2>
        </div>
        <button
          onClick={resetFilters}
          className="flex items-center gap-1.5 px-3 py-1.5 border border-dashed border-light-border dark:border-dark-border text-xs font-semibold rounded-lg hover:bg-danger/5 hover:border-danger/30 text-neutral hover:text-danger transition-colors focus:outline-none"
          title="Reset all filters to default settings"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{STRINGS.filters.resetFilters}</span>
        </button>
      </div>

      {/* Top Row: Date Range + Granularity + Compare Toggle */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
        {/* Date Picker */}
        <div className="flex-1">
          <label className="text-[10px] uppercase font-bold text-neutral dark:text-neutral/80 block mb-1">
            {STRINGS.filters.dateRange}
          </label>
          <DateRangePicker
            startDate={filters.startDate}
            endDate={filters.endDate}
            onChange={(start, end) => setFilters({ startDate: start, endDate: end })}
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Granularity Toggle */}
          <div>
            <label className="text-[10px] uppercase font-bold text-neutral dark:text-neutral/80 block mb-1">
              {STRINGS.filters.granularity}
            </label>
            <div className="flex bg-neutral-100 dark:bg-dark-bg p-0.5 rounded border border-light-border dark:border-dark-border text-sm">
              {(['daily', 'weekly', 'monthly'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setFilters({ granularity: g })}
                  className={`px-3 py-1 font-semibold rounded text-xs transition-colors capitalize ${
                    filters.granularity === g
                      ? 'bg-white dark:bg-dark-card text-brand shadow-sm'
                      : 'text-neutral hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
                  }`}
                >
                  {STRINGS.filters.granularityOptions[g]}
                </button>
              ))}
            </div>
          </div>

          {/* Comparison Mode Toggle */}
          <div>
            <label className="text-[10px] uppercase font-bold text-neutral dark:text-neutral/80 block mb-1">
              {STRINGS.filters.comparison}
            </label>
            <button
              onClick={() => setFilters({ comparisonMode: !filters.comparisonMode })}
              className={`flex items-center gap-1.5 px-3 py-1.5 border rounded text-xs font-semibold shadow-sm transition-colors ${
                filters.comparisonMode
                  ? 'bg-brand/10 border-brand text-brand'
                  : 'bg-white dark:bg-dark-card border-light-border dark:border-dark-border text-neutral hover:bg-neutral-50 dark:hover:bg-dark-border hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Prior Period</span>
            </button>
          </div>
        </div>
      </div>

      <hr className="border-light-border dark:border-dark-border" />

      {/* Bottom Row: Metrics Dropdown + Segment Dropdown */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Metric Selector Dropdown */}
        <div className="relative flex-1" ref={metricRef}>
          <label className="text-[10px] uppercase font-bold text-neutral dark:text-neutral/80 block mb-1">
            {STRINGS.filters.metrics}
          </label>
          <button
            onClick={() => setMetricDropdownOpen(!metricDropdownOpen)}
            className="flex justify-between items-center w-full px-3 py-1.5 border border-light-border dark:border-dark-border rounded bg-white dark:bg-dark-card text-sm text-light-textPrimary dark:text-dark-textPrimary hover:bg-neutral-50 dark:hover:bg-dark-border transition-colors font-semibold"
          >
            <span className="truncate">
              {filters.metrics.map((m) => METRICS[m]?.shortLabel).join(', ')}
            </span>
            <ChevronDown className="w-4 h-4 text-neutral ml-2" />
          </button>

          {metricDropdownOpen && (
            <div className="absolute left-0 mt-1 w-full rounded border border-light-border dark:border-dark-border bg-white dark:bg-dark-card shadow-lg z-30">
              <div className="p-1 space-y-0.5">
                {(Object.keys(METRICS) as MetricId[]).map((mId) => {
                  const m = METRICS[mId]
                  const isSelected = filters.metrics.includes(mId)
                  return (
                    <button
                      key={mId}
                      onClick={() => handleMetricToggle(mId)}
                      className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-left rounded hover:bg-neutral-50 dark:hover:bg-dark-border text-neutral hover:text-light-textPrimary dark:hover:text-dark-textPrimary"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: m.colorHex }}
                        />
                        <span>{m.label}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-brand" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Segment Selector Dropdown */}
        <div className="relative flex-1" ref={segmentRef}>
          <label className="text-[10px] uppercase font-bold text-neutral dark:text-neutral/80 block mb-1">
            {STRINGS.filters.segments}
          </label>
          <button
            onClick={() => setSegmentDropdownOpen(!segmentDropdownOpen)}
            className="flex justify-between items-center w-full px-3 py-1.5 border border-light-border dark:border-dark-border rounded bg-white dark:bg-dark-card text-sm text-light-textPrimary dark:text-dark-textPrimary hover:bg-neutral-50 dark:hover:bg-dark-border transition-colors font-semibold"
          >
            <span className="truncate">
              {filters.segmentType === 'all'
                ? 'All Segments'
                : `${filters.segmentType.toUpperCase()}: ${
                    filters.segmentValues.length === 0 ? 'All' : filters.segmentValues.join(', ')
                  }`}
            </span>
            <ChevronDown className="w-4 h-4 text-neutral ml-2" />
          </button>

          {segmentDropdownOpen && (
            <div className="absolute left-0 mt-1 w-full rounded border border-light-border dark:border-dark-border bg-white dark:bg-dark-card shadow-lg z-30 max-h-[300px] overflow-y-auto">
              <div className="p-1 space-y-1">
                {/* Option to select "All" */}
                <button
                  onClick={() => {
                    handleSegmentTypeChange('all')
                    setSegmentDropdownOpen(false)
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 text-xs text-left rounded hover:bg-neutral-50 dark:hover:bg-dark-border ${
                    filters.segmentType === 'all' ? 'text-brand font-semibold' : 'text-neutral'
                  }`}
                >
                  <span>All Segments (No Dimension Filter)</span>
                  {filters.segmentType === 'all' && <Check className="w-3.5 h-3.5 text-brand" />}
                </button>

                {Object.keys(dimensionsGrouped).map((segType) => (
                  <div key={segType} className="border-t border-light-border dark:border-dark-border pt-1">
                    <button
                      onClick={() => handleSegmentTypeChange(segType)}
                      className={`w-full flex items-center justify-between px-3 py-1 text-xs text-left font-bold capitalize hover:text-brand ${
                        filters.segmentType === segType ? 'text-brand' : 'text-neutral'
                      }`}
                    >
                      <span>Filter by {segType}</span>
                      {filters.segmentType === segType && filters.segmentValues.length === 0 && (
                        <span className="text-[10px] font-normal text-brand">All values</span>
                      )}
                    </button>
                    {filters.segmentType === segType && (
                      <div className="pl-4 mt-0.5 space-y-0.5">
                        {dimensionsGrouped[segType].map((dim) => {
                          const isSelected = filters.segmentValues.includes(dim.segment_value)
                          return (
                            <button
                              key={dim.segment_value}
                              onClick={() => handleSegmentValueToggle(dim.segment_value)}
                              className="w-full flex items-center justify-between px-2 py-1 text-xs text-left rounded hover:bg-neutral-50 dark:hover:bg-dark-border text-neutral hover:text-light-textPrimary dark:hover:text-dark-textPrimary"
                            >
                              <div className="flex items-center gap-1.5">
                                <span>{dim.icon}</span>
                                <span>{dim.segment_value}</span>
                              </div>
                              {isSelected && <Check className="w-3.5 h-3.5 text-brand" />}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
