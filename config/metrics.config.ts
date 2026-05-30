// ─────────────────────────────────────────────────────────
//  Metric Definitions — single source of truth for all
//  metric meta-data, colors, formatting, and thresholds.
// ─────────────────────────────────────────────────────────

export type MetricId = 'revenue' | 'dau' | 'conversion_rate' | 'churn_rate' | 'nps'
export type FormatType = 'currency' | 'number' | 'percent' | 'score'

export interface MetricConfig {
  id: MetricId
  label: string
  shortLabel: string
  description: string
  format: FormatType
  unit: string
  color: string          // chart line / bar color (CSS var references)
  colorHex: string
  higherIsBetter: boolean
  warningPct: number     // % below target → amber
  criticalPct: number    // % below target → red
  owner: string
  icon: string           // emoji
}

export const METRICS: Record<MetricId, MetricConfig> = {
  revenue: {
    id: 'revenue',
    label: 'Total Revenue',
    shortLabel: 'Revenue',
    description: 'Gross revenue across all segments and channels',
    format: 'currency',
    unit: 'USD',
    color: 'var(--color-chart-1)',
    colorHex: '#6D28D9',
    higherIsBetter: true,
    warningPct: 10,
    criticalPct: 20,
    owner: 'Finance',
    icon: '💰',
  },
  dau: {
    id: 'dau',
    label: 'Daily Active Users',
    shortLabel: 'DAU',
    description: 'Unique users who performed at least one action per day',
    format: 'number',
    unit: 'users',
    color: 'var(--color-chart-2)',
    colorHex: '#059669',
    higherIsBetter: true,
    warningPct: 10,
    criticalPct: 20,
    owner: 'Product',
    icon: '👥',
  },
  conversion_rate: {
    id: 'conversion_rate',
    label: 'Conversion Rate',
    shortLabel: 'CVR',
    description: 'Percentage of trial users who convert to paid',
    format: 'percent',
    unit: '%',
    color: 'var(--color-chart-3)',
    colorHex: '#D97706',
    higherIsBetter: true,
    warningPct: 8,
    criticalPct: 15,
    owner: 'Growth',
    icon: '🎯',
  },
  churn_rate: {
    id: 'churn_rate',
    label: 'Churn Rate',
    shortLabel: 'Churn',
    description: 'Percentage of paying users who cancel in a given month',
    format: 'percent',
    unit: '%',
    color: 'var(--color-chart-4)',
    colorHex: '#0EA5E9',
    higherIsBetter: false,
    warningPct: 10,
    criticalPct: 20,
    owner: 'Customer Success',
    icon: '📉',
  },
  nps: {
    id: 'nps',
    label: 'Net Promoter Score',
    shortLabel: 'NPS',
    description: 'Customer satisfaction score ranging from -100 to 100',
    format: 'score',
    unit: '',
    color: 'var(--color-chart-5)',
    colorHex: '#F43F5E',
    higherIsBetter: true,
    warningPct: 10,
    criticalPct: 20,
    owner: 'CX',
    icon: '⭐',
  },
}

export const METRIC_IDS = Object.keys(METRICS) as MetricId[]
export const CHART_COLORS = ['#6D28D9', '#059669', '#D97706', '#0EA5E9', '#F43F5E']
