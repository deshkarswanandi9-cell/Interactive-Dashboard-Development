import React, { useMemo, useState } from 'react'
import { useMetrics } from '../hooks/useMetrics'
import { useFilters } from '../hooks/useFilters'
import { ChartContainer } from '../components/ChartContainer'
import { LineChart } from '../components/charts/LineChart'
import { AreaChart } from '../components/charts/AreaChart'
import { aggregateTimeseries } from '../utils/dataTransform'
import { METRICS } from '../../config/metrics.config'
import type { MetricId } from '../../config/metrics.config'
import { formatValue, formatDate } from '../utils/formatters'
import { Table, Info } from 'lucide-react'

export const Trends: React.FC = () => {
  const { timeseries, events, isLoading, isError } = useMetrics()
  const { filters } = useFilters()

  const [rollingWindow, setRollingWindow] = useState<number>(0) // 0 = off, 7 = 7 days, 30 = 30 days
  const [showYoY, setShowYoY] = useState<boolean>(false)
  const [sortField, setSortField] = useState<string>('date')
  const [sortAsc, setSortAsc] = useState<boolean>(false)

  // 1. Process timeseries according to granularity and segment filters
  const processedData = useMemo(() => {
    // Filter raw data to selected date range and metrics
    const subset = timeseries.filter(
      (d) =>
        d.date >= filters.startDate &&
        d.date <= filters.endDate &&
        filters.metrics.includes(d.metric_name as MetricId)
    )

    // Aggregate to correct granularity
    return aggregateTimeseries(
      subset,
      filters.granularity,
      filters.segmentType,
      filters.segmentValues
    )
  }, [timeseries, filters.startDate, filters.endDate, filters.granularity, filters.segmentType, filters.segmentValues, filters.metrics])

  // 2. Prep residuals/deviation data (value - target) for primary metric
  const residualsData = useMemo(() => {
    if (processedData.length === 0 || filters.metrics.length === 0) return []
    const primaryMetric = filters.metrics[0]

    return processedData
      .filter((d) => d.metric_name === primaryMetric)
      .map((d) => ({
        date: d.date,
        deviation: Math.round((d.value - d.target) * 100) / 100,
        value: d.value,
        target: d.target,
        metric_name: d.metric_name,
      }))
  }, [processedData, filters.metrics])

  // 3. Prep data table points
  const tableData = useMemo(() => {
    // Sort table data dynamically
    const sorted = [...processedData]
    sorted.sort((a, b) => {
      const aVal = a[sortField as keyof typeof a]
      const bVal = b[sortField as keyof typeof b]

      if (typeof aVal === 'string') {
        const bStr = typeof bVal === 'string' ? bVal : String(bVal || '')
        return sortAsc ? aVal.localeCompare(bStr) : bStr.localeCompare(aVal)
      } else {
        const aNum = typeof aVal === 'number' ? aVal : Number(aVal) || 0
        const bNum = typeof bVal === 'number' ? bVal : Number(bVal) || 0
        return sortAsc ? aNum - bNum : bNum - aNum
      }
    })
    return sorted
  }, [processedData, sortField, sortAsc])

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortAsc(!sortAsc)
    } else {
      setSortField(field)
      setSortAsc(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin mb-4" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-center p-6">
        <span className="text-3xl mb-2">⚠️</span>
        <h3 className="text-lg font-bold text-light-textPrimary dark:text-dark-textPrimary">Failed to load trend data</h3>
      </div>
    )
  }

  const primaryMetric = filters.metrics[0] || 'revenue'

  return (
    <div className="space-y-6">
      {/* Overlay Configuration Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          {/* Rolling Average Toggle */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-neutral dark:text-neutral/80">
              Moving Average (Primary Metric)
            </span>
            <div className="flex bg-neutral-100 dark:bg-dark-bg p-0.5 rounded border border-light-border dark:border-dark-border text-sm">
              {[
                { val: 0, label: 'Off' },
                { val: 7, label: '7-Day' },
                { val: 30, label: '30-Day' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  onClick={() => setRollingWindow(opt.val)}
                  className={`px-3 py-1 font-semibold rounded text-xs transition-colors ${
                    rollingWindow === opt.val
                      ? 'bg-white dark:bg-dark-card text-brand shadow-sm'
                      : 'text-neutral hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* YoY Ghost line Toggle */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-neutral dark:text-neutral/80">
              Year-over-Year Ghost line
            </span>
            <button
              onClick={() => setShowYoY(!showYoY)}
              className={`flex items-center gap-1.5 px-3 py-1.5 border rounded text-xs font-semibold shadow-sm transition-colors ${
                showYoY
                  ? 'bg-brand/10 border-brand text-brand'
                  : 'bg-white dark:bg-dark-card border-light-border dark:border-dark-border text-neutral hover:bg-neutral-50 dark:hover:bg-dark-border hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
              }`}
            >
              <span>{showYoY ? 'Hide YoY line' : 'Show YoY Line'}</span>
            </button>
          </div>
        </div>

        {/* Info label */}
        <div className="flex items-center gap-1 text-xs text-neutral dark:text-neutral/80">
          <Info className="w-4 h-4 text-brand" />
          <span>YoY comparison handles leap years and seasonal aligning.</span>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 gap-6">
        {/* Primary Line Chart */}
        <ChartContainer
          title="Time-Series Trend Details"
          description="Main time-series chart showing selected metrics with optional rolling averages and historical overlays"
          csvData={processedData}
        >
          <LineChart
            data={processedData}
            metrics={filters.metrics}
            granularity={filters.granularity}
            showTargets={filters.showTargets}
            showEvents={filters.showEvents}
            events={events}
            rollingAvgWindow={rollingWindow}
            showYoY={showYoY}
          />
        </ChartContainer>

        {/* Residuals/Deviation Chart */}
        {residualsData.length > 0 && (
          <ChartContainer
            title={`Deviation from Target: ${METRICS[primaryMetric]?.label || ''}`}
            description="Difference between actual observed values and target guidelines (Values above 0 exceed targets)"
            csvData={residualsData}
          >
            <AreaChart
              data={residualsData}
              dataKey="deviation"
              metricId={primaryMetric}
              granularity={filters.granularity}
              color={residualsData.some(d => d.deviation < 0) ? '#DC2626' : undefined}
            />
          </ChartContainer>
        )}

        {/* Data Table */}
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card p-4 shadow-card">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-1.5">
              <Table className="w-4 h-4 text-brand" />
              <h3 className="font-semibold text-sm tracking-wide text-light-textPrimary dark:text-dark-textPrimary uppercase">
                Detailed Metrics Log
              </h3>
            </div>
            <span className="text-xs text-neutral dark:text-neutral/80 font-semibold">
              Showing {tableData.length} records
            </span>
          </div>

          <div className="overflow-x-auto max-h-[300px] border border-light-border dark:border-dark-border rounded">
            <table className="min-w-full text-xs text-left">
              <thead className="bg-neutral-50 dark:bg-dark-bg text-neutral dark:text-neutral/80 uppercase font-bold sticky top-0 border-b border-light-border dark:border-dark-border">
                <tr>
                  <th onClick={() => handleSort('date')} className="px-4 py-3 cursor-pointer hover:bg-neutral-100 dark:hover:bg-dark-border/40 select-none">
                    Date {sortField === 'date' && (sortAsc ? '▲' : '▼')}
                  </th>
                  <th onClick={() => handleSort('metric_name')} className="px-4 py-3 cursor-pointer hover:bg-neutral-100 dark:hover:bg-dark-border/40 select-none">
                    Metric {sortField === 'metric_name' && (sortAsc ? '▲' : '▼')}
                  </th>
                  <th onClick={() => handleSort('value')} className="px-4 py-3 cursor-pointer hover:bg-neutral-100 dark:hover:bg-dark-border/40 select-none">
                    Value {sortField === 'value' && (sortAsc ? '▲' : '▼')}
                  </th>
                  <th onClick={() => handleSort('target')} className="px-4 py-3 cursor-pointer hover:bg-neutral-100 dark:hover:bg-dark-border/40 select-none">
                    Target {sortField === 'target' && (sortAsc ? '▲' : '▼')}
                  </th>
                  <th onClick={() => handleSort('yoy_change_pct')} className="px-4 py-3 cursor-pointer hover:bg-neutral-100 dark:hover:bg-dark-border/40 select-none">
                    YoY Change % {sortField === 'yoy_change_pct' && (sortAsc ? '▲' : '▼')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-dark-border font-medium text-light-textPrimary dark:text-dark-textPrimary">
                {tableData.map((row, idx) => {
                  const config = METRICS[row.metric_name as MetricId]
                  return (
                    <tr key={idx} className="hover:bg-neutral-50 dark:hover:bg-dark-bg/40 transition-colors">
                      <td className="px-4 py-2.5 font-mono">{formatDate(row.date, 'short')}</td>
                      <td className="px-4 py-2.5 font-bold">{config?.shortLabel || row.metric_name}</td>
                      <td className="px-4 py-2.5 font-mono font-bold text-brand">
                        {formatValue(row.value, config?.format || 'number')}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-neutral">
                        {formatValue(row.target, config?.format || 'number')}
                      </td>
                      <td className={`px-4 py-2.5 font-mono ${
                        (row.yoy_change_pct || 0) >= 0 ? 'text-success' : 'text-danger'
                      }`}>
                        {(row.yoy_change_pct || 0) >= 0 ? '+' : ''}
                        {(row.yoy_change_pct || 0).toFixed(1)}%
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
