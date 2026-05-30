import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMetrics } from '../hooks/useMetrics'
import { useFilters } from '../hooks/useFilters'
import { KPICard } from '../components/KPICard'
import { ChartContainer } from '../components/ChartContainer'
import { LineChart } from '../components/charts/LineChart'
import { BarChart } from '../components/charts/BarChart'
import { FunnelChart } from '../components/charts/FunnelChart'
import { aggregateValue, aggregateTimeseries, getFunnelData } from '../utils/dataTransform'
import type { MetricId } from '../../config/metrics.config'
import { METRIC_IDS } from '../../config/metrics.config'

export const Overview: React.FC = () => {
  const navigate = useNavigate()
  const { timeseries, events, isLoading, isError } = useMetrics()
  const { filters, setFilters } = useFilters()

  // 1. Calculate dates for current and prior periods
  const currentPeriodData = useMemo(() => {
    return timeseries.filter(d => d.date >= filters.startDate && d.date <= filters.endDate)
  }, [timeseries, filters.startDate, filters.endDate])

  // Get matching prior period of same length
  const priorPeriodData = useMemo(() => {
    const currentStart = new Date(filters.startDate)
    const currentEnd = new Date(filters.endDate)
    const diffMs = currentEnd.getTime() - currentStart.getTime()
    
    const priorEnd = new Date(currentStart.getTime() - 1000 * 60 * 60 * 24)
    const priorStart = new Date(priorEnd.getTime() - diffMs)

    const priorStartStr = priorStart.toISOString().slice(0, 10)
    const priorEndStr = priorEnd.toISOString().slice(0, 10)

    return timeseries.filter(d => d.date >= priorStartStr && d.date <= priorEndStr)
  }, [timeseries, filters.startDate, filters.endDate])

  // 2. Aggregate current values for all 5 KPI cards
  const kpiData = useMemo(() => {
    if (timeseries.length === 0) return null

    const data: Record<MetricId, { current: number; prior: number; target: number; sparkline: number[] }> = {} as Record<MetricId, { current: number; prior: number; target: number; sparkline: number[] }>

    for (const mId of METRIC_IDS) {
      const currentPts = currentPeriodData.filter(d => d.metric_name === mId)
      const priorPts = priorPeriodData.filter(d => d.metric_name === mId)
      
      const currentVal = aggregateValue(currentPts, mId, currentPeriodData)
      const priorVal = aggregateValue(priorPts, mId, priorPeriodData)
      const targetVal = aggregateValue(
        currentPts.map(p => ({ ...p, value: p.target })),
        mId,
        currentPeriodData.map(p => ({ ...p, value: p.target }))
      )

      // Sparkline (last 14 days of current period)
      const dailyAggregated = aggregateTimeseries(currentPts, 'daily')
      const sparklineVals = dailyAggregated.slice(-14).map(d => d.value)

      data[mId] = {
        current: currentVal,
        prior: priorVal,
        target: targetVal,
        sparkline: sparklineVals,
      }
    }
    return data
  }, [timeseries, currentPeriodData, priorPeriodData])

  // 3. Prep data for: Revenue over Time (line chart)
  const lineChartData = useMemo(() => {
    const revData = timeseries.filter(d => d.metric_name === 'revenue')
    return aggregateTimeseries(revData, filters.granularity, filters.segmentType, filters.segmentValues)
      .filter(d => d.date >= filters.startDate && d.date <= filters.endDate)
  }, [timeseries, filters.startDate, filters.endDate, filters.granularity, filters.segmentType, filters.segmentValues])

  // 4. Prep data for: Revenue by Segment (horizontal stacked bar, Dec 2025 / selected period)
  const segmentBarData = useMemo(() => {
    const revData = currentPeriodData.filter(d => d.metric_name === 'revenue')
    
    // Group by segment value
    const valMap: Record<string, number> = {}
    const targetMap: Record<string, number> = {}

    for (const pt of revData) {
      valMap[pt.segment_value] = (valMap[pt.segment_value] || 0) + pt.value
      targetMap[pt.segment_value] = (targetMap[pt.segment_value] || 0) + pt.target
    }

    return Object.keys(valMap).map(key => ({
      name: key,
      Revenue: Math.round(valMap[key]),
      Target: Math.round(targetMap[key]),
    }))
  }, [currentPeriodData])

  // 5. Prep data for: Conversion Funnel (Awareness -> Trial -> Paid)
  const funnelData = useMemo(() => {
    if (!kpiData) return []
    const summary = {
      revenue: kpiData.revenue.current,
      dau: kpiData.dau.current,
      conversion_rate: kpiData.conversion_rate.current,
      churn_rate: kpiData.churn_rate.current,
      nps: kpiData.nps.current,
    }
    return getFunnelData(summary)
  }, [kpiData])

  // 6. Prep data for: Top 5 vs Bottom 5 comparison
  const performanceBarData = useMemo(() => {
    // Get revenue per segment value across the selection
    const revData = currentPeriodData.filter(d => d.metric_name === 'revenue')
    const valMap: Record<string, number> = {}

    for (const pt of revData) {
      valMap[pt.segment_value] = (valMap[pt.segment_value] || 0) + pt.value
    }

    const sorted = Object.keys(valMap)
      .map(key => ({ name: key, Revenue: Math.round(valMap[key]) }))
      .sort((a, b) => b.Revenue - a.Revenue)

    return sorted
  }, [currentPeriodData])

  const handleCardClick = (mId: MetricId) => {
    navigate(`/trends?metrics=${mId}&startDate=${filters.startDate}&endDate=${filters.endDate}`)
  }

  const handleSegmentFilter = (segmentVal: string) => {
    // Try to find the dimension segment type
    const match = timeseries.find(t => t.segment_value === segmentVal)
    if (match) {
      setFilters({
        segmentType: match.segment,
        segmentValues: [segmentVal],
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin mb-4" />
      </div>
    )
  }

  if (isError || !kpiData) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-center p-6">
        <span className="text-3xl mb-2">⚠️</span>
        <h3 className="text-lg font-bold text-light-textPrimary dark:text-dark-textPrimary">Failed to load overview data</h3>
        <p className="text-sm text-neutral dark:text-neutral/80 mt-1">Please try refreshing the page or checking your configuration.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {METRIC_IDS.map((mId) => {
          const stats = kpiData[mId]
          return (
            <KPICard
              key={mId}
              metricId={mId}
              currentValue={stats.current}
              priorValue={stats.prior}
              targetValue={stats.target}
              sparklineData={stats.sparkline}
              onClick={() => handleCardClick(mId)}
            />
          )
        })}
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Full-width Line Chart (spanning 2 columns) */}
        <div className="lg:col-span-2">
          <ChartContainer
            title="Revenue over Time"
            description="Daily revenue trends including target line overlays and major campaign annotations"
            csvData={lineChartData}
          >
            <LineChart
              data={lineChartData}
              metrics={['revenue']}
              granularity={filters.granularity}
              showTargets={filters.showTargets}
              showEvents={filters.showEvents}
              events={events}
            />
          </ChartContainer>
        </div>

        {/* Conversion Funnel */}
        <div className="lg:col-span-1">
          <ChartContainer
            title="Conversion Funnel"
            description="Analysis of awareness impressions, trial signups, and paid user conversions"
            csvData={funnelData}
          >
            <FunnelChart data={funnelData} />
          </ChartContainer>
        </div>

        {/* Revenue by Segment */}
        <div className="lg:col-span-1.5">
          <ChartContainer
            title="Revenue by Segment Value"
            description="Total revenue split by dimensions. Click on a bar to filter dashboard data to that segment."
            csvData={segmentBarData}
          >
            <BarChart
              data={segmentBarData}
              dataKeys={['Revenue', 'Target']}
              xAxisKey="name"
              layout="vertical"
              onBarClick={handleSegmentFilter}
            />
          </ChartContainer>
        </div>

        {/* Top/Bottom Segment Performers */}
        <div className="lg:col-span-1.5">
          <ChartContainer
            title="Segment Rank Performance"
            description="Ranking of segment dimensions by revenue contribution"
            csvData={performanceBarData}
          >
            <BarChart
              data={performanceBarData}
              dataKeys={['Revenue']}
              xAxisKey="name"
              layout="horizontal"
              colors={['#059669', '#3B82F6', '#D97706', '#F59E0B', '#DC2626']}
              onBarClick={handleSegmentFilter}
            />
          </ChartContainer>
        </div>
      </div>
    </div>
  )
}
