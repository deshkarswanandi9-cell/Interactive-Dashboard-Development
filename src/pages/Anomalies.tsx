import React, { useMemo, useState, useEffect } from 'react'
import { useMetrics } from '../hooks/useMetrics'
import { useFilters } from '../hooks/useFilters'
import { ChartContainer } from '../components/ChartContainer'
import { LineChart } from '../components/charts/LineChart'
import { detectAnomaliesZScore, detectAnomaliesIQR } from '../utils/anomalyDetect'
import { METRICS } from '../../config/metrics.config'
import type { MetricId } from '../../config/metrics.config'
import { formatValue, formatDate } from '../utils/formatters'
import { AlertCircle, CheckCircle, Bell, ShieldCheck, Mail, MessageSquare } from 'lucide-react'

export const Anomalies: React.FC = () => {
  const { timeseries, events } = useMetrics()
  const { filters } = useFilters()

  // Detection method selected state (local override or settings fallback)
  const [method, setMethod] = useState<'zscore' | 'iqr'>('zscore')
  
  // Track resolved anomalies in local storage (stores keys: "date::metric::segmentValue")
  const [resolvedKeys, setResolvedKeys] = useState<string[]>(() => {
    const saved = localStorage.getItem('resolved-anomalies')
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem('resolved-anomalies', JSON.stringify(resolvedKeys))
  }, [resolvedKeys])

  // 1. Calculate anomalies for the current filtered datasets
  const allAnomalies = useMemo(() => {
    if (timeseries.length === 0) return []

    // Detect anomalies on entire timeseries to maintain proper z-score history
    const detected =
      method === 'zscore'
        ? detectAnomaliesZScore(timeseries)
        : detectAnomaliesIQR(timeseries)

    // Filter to selected date bounds
    return detected.filter(
      (d) => d.date >= filters.startDate && d.date <= filters.endDate
    )
  }, [timeseries, method, filters.startDate, filters.endDate])

  // Split anomalies into open / resolved
  const anomalyLog = useMemo(() => {
    return allAnomalies.map((anom) => {
      const key = `${anom.date}::${anom.metric_name}::${anom.segment_value}`
      const isResolved = resolvedKeys.includes(key)
      return {
        ...anom,
        key,
        isResolved,
      }
    })
  }, [allAnomalies, resolvedKeys])

  // Count active/open anomalies
  const openCount = useMemo(() => {
    return anomalyLog.filter((a) => !a.isResolved).length
  }, [anomalyLog])

  const criticalOpenCount = useMemo(() => {
    return anomalyLog.filter((a) => !a.isResolved && a.severity === 'red').length
  }, [anomalyLog])

  const warningOpenCount = useMemo(() => {
    return anomalyLog.filter((a) => !a.isResolved && a.severity === 'amber').length
  }, [anomalyLog])

  // Mark resolved toggle
  const toggleResolve = (key: string) => {
    setResolvedKeys((prev) => {
      if (prev.includes(key)) {
        return prev.filter((k) => k !== key)
      } else {
        return [...prev, key]
      }
    })
  }

  // Inject anomaly flags into timeseries for plotting
  const timeseriesWithAnomalies = useMemo(() => {
    return timeseries.map((pt) => {
      // Find matching anomaly
      const match = allAnomalies.find(
        (a) =>
          a.date === pt.date &&
          a.metric_name === pt.metric_name &&
          a.segment_value === pt.segment_value
      )
      return {
        ...pt,
        is_anomaly: match ? !resolvedKeys.includes(`${pt.date}::${pt.metric_name}::${pt.segment_value}`) : false,
      }
    })
  }, [timeseries, allAnomalies, resolvedKeys])

  // Filter timeseries for Line Chart
  const lineChartData = useMemo(() => {
    const primaryMetric = filters.metrics[0] || 'revenue'
    const subset = timeseriesWithAnomalies.filter(
      (pt) =>
        pt.date >= filters.startDate &&
        pt.date <= filters.endDate &&
        pt.metric_name === primaryMetric
    )

    // Aggregate values
    const groups: Record<string, typeof subset> = {}
    for (const pt of subset) {
      if (!groups[pt.date]) groups[pt.date] = []
      groups[pt.date].push(pt)
    }

    return Object.keys(groups).map((date) => {
      const points = groups[date]
      const hasAnomaly = points.some((p) => p.is_anomaly)
      // Simple mean for metric
      const sum = points.reduce((s, p) => s + p.value, 0)
      const targetSum = points.reduce((s, p) => s + p.target, 0)

      return {
        date,
        metric_name: primaryMetric,
        value: Math.round((sum / points.length) * 100) / 100,
        target: Math.round((targetSum / points.length) * 100) / 100,
        segment: 'all',
        segment_value: 'All',
        is_anomaly: hasAnomaly,
      }
    })
  }, [timeseriesWithAnomalies, filters.startDate, filters.endDate, filters.metrics])

  // Slack/Email Export body
  const getShareBody = (type: 'slack' | 'email') => {
    const active = anomalyLog.filter((a) => !a.isResolved)
    if (active.length === 0) return 'No active anomalies'

    const header = `⚠️ METRICSFLOW SYSTEM ALERT: ${active.length} active anomalies detected!\n`
    const list = active
      .map(
        (a) =>
          `• [${a.severity.toUpperCase()}] ${METRICS[a.metric_name as MetricId]?.label} in ${a.segment_value}: Observed ${a.value} vs expected ${a.expectedValue} (Date: ${a.date})`
      )
      .join('\n')

    if (type === 'slack') {
      return encodeURIComponent(`${header}\n${list}`)
    }
    return encodeURIComponent(`Subject: MetricsFlow System Alert\n\n${header}\n${list}`)
  }

  return (
    <div className="space-y-6">
      {/* Upper Status Banner Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Banner */}
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card p-4 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-brand-50 dark:bg-brand/10 flex items-center justify-center text-brand shrink-0">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-neutral uppercase tracking-wider">Active Alerts</h4>
            <span className="text-2xl font-mono font-extrabold text-light-textPrimary dark:text-dark-textPrimary">
              {openCount}
            </span>
          </div>
        </div>

        {/* Critical Red Banner */}
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card p-4 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-danger-light dark:bg-danger/10 flex items-center justify-center text-danger shrink-0">
            <AlertCircle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-neutral uppercase tracking-wider">Critical Failures</h4>
            <span className="text-2xl font-mono font-extrabold text-danger">
              {criticalOpenCount}
            </span>
          </div>
        </div>

        {/* Warning Amber Banner */}
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card p-4 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-warning-light dark:bg-warning/10 flex items-center justify-center text-warning shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-neutral uppercase tracking-wider">Warning Alerts</h4>
            <span className="text-2xl font-mono font-extrabold text-warning">
              {warningOpenCount}
            </span>
          </div>
        </div>
      </div>

      {/* Toggle Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card shadow-sm">
        {/* Detection Method toggle */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase font-bold text-neutral dark:text-neutral/80">
            Detection Method
          </span>
          <div className="flex bg-neutral-100 dark:bg-dark-bg p-0.5 rounded border border-light-border dark:border-dark-border text-sm">
            {[
              { val: 'zscore', label: 'Z-Score (|Z| > 2.5)' },
              { val: 'iqr', label: 'IQR (1.5 × IQR bounds)' },
            ].map((opt) => (
              <button
                key={opt.val}
                onClick={() => setMethod(opt.val as 'zscore' | 'iqr')}
                className={`px-3 py-1 font-semibold rounded text-xs transition-colors ${
                  method === opt.val
                    ? 'bg-white dark:bg-dark-card text-brand shadow-sm'
                    : 'text-neutral hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Integration Sharing Shortcuts */}
        <div className="flex items-center gap-2">
          <a
            href={`https://slack.com/app_redirect?channel=general&text=${getShareBody('slack')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 border border-light-border dark:border-dark-border rounded text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-dark-border text-neutral hover:text-light-textPrimary dark:hover:text-dark-textPrimary shadow-sm"
          >
            <MessageSquare className="w-4 h-4 text-purple-500" />
            <span>Send to Slack</span>
          </a>
          <a
            href={`mailto:alerts@company.com?body=${getShareBody('email')}`}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-light-border dark:border-dark-border rounded text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-dark-border text-neutral hover:text-light-textPrimary dark:hover:text-dark-textPrimary shadow-sm"
          >
            <Mail className="w-4 h-4 text-red-400" />
            <span>Share via Email</span>
          </a>
        </div>
      </div>

      {/* Main Charts & Logs */}
      <div className="grid grid-cols-1 gap-6">
        {/* Timeline Chart */}
        <ChartContainer
          title={`Anomaly Highlight Timeline: ${METRICS[filters.metrics[0] || 'revenue']?.label}`}
          description="Timeline showing metric values with statistically anomalous deviations highlighted in red. Click resolved in the log table to dismiss outlier highlights."
          csvData={lineChartData}
        >
          <LineChart
            data={lineChartData}
            metrics={[filters.metrics[0] || 'revenue']}
            granularity={filters.granularity}
            showTargets={filters.showTargets}
            showEvents={filters.showEvents}
            events={events}
          />
        </ChartContainer>

        {/* Anomalies Table */}
        <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card p-4 shadow-card">
          <h3 className="font-semibold text-sm tracking-wide text-light-textPrimary dark:text-dark-textPrimary uppercase mb-4">
            Anomaly Log Table
          </h3>
          
          <div className="overflow-x-auto border border-light-border dark:border-dark-border rounded">
            {anomalyLog.length === 0 ? (
              <div className="text-center p-8 text-neutral dark:text-neutral/80 text-xs">
                No alerts detected. All systems operating normally!
              </div>
            ) : (
              <table className="min-w-full text-xs text-left">
                <thead className="bg-neutral-50 dark:bg-dark-bg text-neutral dark:text-neutral/80 uppercase font-bold border-b border-light-border dark:border-dark-border">
                  <tr>
                    <th className="px-4 py-3">Severity</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Metric</th>
                    <th className="px-4 py-3">Segment</th>
                    <th className="px-4 py-3 text-right">Value</th>
                    <th className="px-4 py-3 text-right">Expected</th>
                    <th className="px-4 py-3 text-right">Deviation Score</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-border dark:divide-dark-border font-medium text-light-textPrimary dark:text-dark-textPrimary">
                  {anomalyLog.map((row) => {
                    const config = METRICS[row.metric_name as MetricId]
                    return (
                      <tr key={row.key} className={`hover:bg-neutral-50 dark:hover:bg-dark-bg/40 transition-colors ${row.isResolved ? 'opacity-55' : ''}`}>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            row.severity === 'red' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          }`}>
                            {row.severity === 'red' ? 'Critical' : 'Warning'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono">{formatDate(row.date, 'short')}</td>
                        <td className="px-4 py-3 font-bold">{config?.shortLabel || row.metric_name}</td>
                        <td className="px-4 py-3">{row.segment_value}</td>
                        <td className="px-4 py-3 text-right font-mono font-bold">
                          {formatValue(row.value, config?.format || 'number')}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-neutral">
                          {formatValue(row.expectedValue, config?.format || 'number')}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold">
                          {row.score > 0 ? '+' : ''}{row.score} {row.method === 'zscore' ? 'σ' : 'IQR'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => toggleResolve(row.key)}
                            className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold rounded shadow-sm transition-colors mx-auto ${
                              row.isResolved
                                ? 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800'
                                : 'bg-brand text-white hover:bg-brand-600'
                            }`}
                          >
                            {row.isResolved ? (
                              <>
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>Resolved</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>Resolve</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
