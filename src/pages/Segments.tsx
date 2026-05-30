import React, { useMemo } from 'react'
import { useMetrics } from '../hooks/useMetrics'
import { useFilters } from '../hooks/useFilters'
import { ChartContainer } from '../components/ChartContainer'
import { BarChart } from '../components/charts/BarChart'
import { DonutChart } from '../components/charts/DonutChart'
import { HeatmapChart } from '../components/charts/HeatmapChart'
import { ScatterChart } from '../components/charts/ScatterChart'
import { LineChart } from '../components/charts/LineChart'
import { METRICS } from '../../config/metrics.config'
import { aggregateValue } from '../utils/dataTransform'
import { formatValue } from '../utils/formatters'

export const Segments: React.FC = () => {
  const { timeseries, dimensions, isLoading, isError } = useMetrics()
  const { filters } = useFilters()

  // 1. Determine active segment type to break down.
  // If 'all' is selected globally, we fallback to 'region' for page breakdown display.
  const activeSegmentType = useMemo(() => {
    return filters.segmentType === 'all' ? 'region' : filters.segmentType
  }, [filters.segmentType])

  // Get all segment values for active segment type
  const segmentValuesList = useMemo(() => {
    return dimensions
      .filter((d) => d.segment === activeSegmentType)
      .map((d) => d.segment_value)
  }, [dimensions, activeSegmentType])

  // Filter current period timeseries
  const periodData = useMemo(() => {
    return timeseries.filter(
      (d) =>
        d.date >= filters.startDate &&
        d.date <= filters.endDate &&
        d.segment === activeSegmentType
    )
  }, [timeseries, filters.startDate, filters.endDate, activeSegmentType])

  // Primary metric analyzed
  const primaryMetric = filters.metrics[0] || 'revenue'

  // 2. Prep data for: Grouped bar chart (Segment values side by side)
  const barChartData = useMemo(() => {
    return segmentValuesList.map((val) => {
      const row: Record<string, string | number> = { name: val }
      const valPoints = periodData.filter(
        (d) => d.segment_value === val && d.metric_name === primaryMetric
      )
      
      row[primaryMetric] = aggregateValue(valPoints, primaryMetric, periodData)
      row[`${primaryMetric}Target`] = aggregateValue(
        valPoints.map(p => ({ ...p, value: p.target })),
        primaryMetric,
        periodData.map(p => ({ ...p, value: p.target }))
      )
      return row
    })
  }, [periodData, segmentValuesList, primaryMetric])

  // 3. Prep data for: Donut chart (Share of total)
  const donutChartData = useMemo(() => {
    return segmentValuesList.map((val) => {
      const valPoints = periodData.filter(
        (d) => d.segment_value === val && d.metric_name === primaryMetric
      )
      return {
        name: val,
        value: Math.round(aggregateValue(valPoints, primaryMetric, periodData) * 100) / 100,
      }
    }).filter(d => d.value > 0)
  }, [periodData, segmentValuesList, primaryMetric])

  // 4. Prep data for: Heatmap (segments x months)
  const heatmapData = useMemo(() => {
    // Group values by segment_value and month (YYYY-MM)
    const points: { segmentValue: string; dateLabel: string; value: number }[] = []

    for (const val of segmentValuesList) {
      const valPoints = periodData.filter(
        (d) => d.segment_value === val && d.metric_name === primaryMetric
      )

      // Group by month
      const monthGroups: Record<string, typeof valPoints> = {}
      for (const pt of valPoints) {
        const monthKey = pt.date.slice(0, 7) // YYYY-MM
        if (!monthGroups[monthKey]) monthGroups[monthKey] = []
        monthGroups[monthKey].push(pt)
      }

      for (const month of Object.keys(monthGroups)) {
        const valAgg = aggregateValue(monthGroups[month], primaryMetric, periodData)
        points.push({
          segmentValue: val,
          dateLabel: month,
          value: Math.round(valAgg * 100) / 100,
        })
      }
    }

    return points
  }, [periodData, segmentValuesList, primaryMetric])

  // 5. Prep data for: Small multiples (mini trends for each segment value)
  const smallMultiplesData = useMemo(() => {
    const list: Record<string, typeof periodData> = {}
    
    for (const val of segmentValuesList) {
      const valPoints = periodData.filter(
        (d) => d.segment_value === val && d.metric_name === primaryMetric
      )
      
      list[val] = [...valPoints].sort((a, b) => a.date.localeCompare(b.date))
    }
    return list
  }, [periodData, segmentValuesList, primaryMetric])

  // 6. Prep data for: Correlation scatter plot (x=selected metric, y=dau, size=nps/conversion_rate)
  const scatterChartData = useMemo(() => {
    const yMetric = primaryMetric === 'dau' ? 'revenue' : 'dau'
    const zMetric = primaryMetric === 'conversion_rate' ? 'nps' : 'conversion_rate'

    return segmentValuesList.map((val) => {
      const valPoints = timeseries.filter(
        (d) =>
          d.date >= filters.startDate &&
          d.date <= filters.endDate &&
          d.segment_value === val
      )

      const xPts = valPoints.filter((d) => d.metric_name === primaryMetric)
      const yPts = valPoints.filter((d) => d.metric_name === yMetric)
      const zPts = valPoints.filter((d) => d.metric_name === zMetric)

      return {
        name: val,
        xValue: aggregateValue(xPts, primaryMetric, valPoints),
        yValue: aggregateValue(yPts, yMetric, valPoints),
        zValue: aggregateValue(zPts, zMetric, valPoints),
      }
    })
  }, [timeseries, filters.startDate, filters.endDate, segmentValuesList, primaryMetric])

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
        <h3 className="text-lg font-bold text-light-textPrimary dark:text-dark-textPrimary">Failed to load segment data</h3>
      </div>
    )
  }

  const metricConfig = METRICS[primaryMetric]
  const scatterYConfig = METRICS[primaryMetric === 'dau' ? 'revenue' : 'dau']
  const scatterZConfig = METRICS[primaryMetric === 'conversion_rate' ? 'nps' : 'conversion_rate']

  return (
    <div className="space-y-6">
      {/* Upper Grid: Bar + Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ChartContainer
            title={`${metricConfig?.label} comparison`}
            description={`Breakdown of ${metricConfig?.shortLabel} performance across ${activeSegmentType} segment values`}
            csvData={barChartData}
          >
            <BarChart
              data={barChartData}
              dataKeys={[primaryMetric, `${primaryMetric}Target`]}
              xAxisKey="name"
              layout="horizontal"
            />
          </ChartContainer>
        </div>

        <div className="lg:col-span-1">
          <ChartContainer
            title="Percentage Contribution"
            description={`Share of total ${metricConfig?.shortLabel} volume by segment value`}
            csvData={donutChartData}
          >
            <DonutChart data={donutChartData} format={metricConfig?.format} />
          </ChartContainer>
        </div>
      </div>

      {/* Middle Grid: Heatmap + Scatter */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer
          title="Performance Heatmap Matrix"
          description={`Monthly intensity breakdown of ${metricConfig?.shortLabel} by segment values`}
          csvData={heatmapData}
        >
          <HeatmapChart data={heatmapData} format={metricConfig?.format} />
        </ChartContainer>

        <ChartContainer
          title="Segment Correlation Map"
          description={`Scatter analysis correlating ${metricConfig?.shortLabel} (X) with ${scatterYConfig?.shortLabel} (Y). Bubble size represents ${scatterZConfig?.shortLabel}.`}
          csvData={scatterChartData}
        >
          <ScatterChart
            data={scatterChartData}
            xMetric={primaryMetric}
            yMetric={primaryMetric === 'dau' ? 'revenue' : 'dau'}
            zMetric={primaryMetric === 'conversion_rate' ? 'nps' : 'conversion_rate'}
          />
        </ChartContainer>
      </div>

      {/* Bottom Grid: Small multiples */}
      <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card p-4 shadow-card">
        <h3 className="font-semibold text-sm tracking-wide text-light-textPrimary dark:text-dark-textPrimary uppercase mb-4">
          Segment Small Multiples — {metricConfig?.shortLabel} trends
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {segmentValuesList.map((val) => {
            const chartPoints = smallMultiplesData[val] || []
            return (
              <div
                key={val}
                className="border border-light-border dark:border-dark-border rounded p-3 bg-neutral-50/50 dark:bg-dark-bg/25 flex flex-col justify-between h-40"
              >
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-xs text-light-textPrimary dark:text-dark-textPrimary">
                    {val}
                  </span>
                  <span className="font-mono text-xs font-bold text-brand">
                    {chartPoints.length > 0
                      ? formatValue(chartPoints[chartPoints.length - 1].value, metricConfig?.format, true)
                      : '—'}
                  </span>
                </div>
                <div className="flex-1 min-h-[90px] mt-2">
                  {chartPoints.length > 0 ? (
                    <LineChart
                      data={chartPoints}
                      metrics={[primaryMetric]}
                      granularity={filters.granularity}
                      showTargets={false}
                      showEvents={false}
                    />
                  ) : (
                    <div className="flex items-center justify-center text-[10px] text-neutral h-full">
                      No data
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
