import type { FormatType } from '../../config/metrics.config'

// ─── Number Formatters ────────────────────────────────────

export function formatValue(value: number, format: FormatType, short = false): string {
  if (value === null || value === undefined || isNaN(value)) return '—'

  switch (format) {
    case 'currency': return formatCurrency(value, short)
    case 'number':   return formatNumber(value, short)
    case 'percent':  return formatPercent(value)
    case 'score':    return formatScore(value)
    default:         return String(value)
  }
}

export function formatCurrency(value: number, short = false): string {
  if (short) {
    if (Math.abs(value) >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`
    if (Math.abs(value) >= 1_000)     return `$${(value / 1_000).toFixed(1)}K`
    return `$${value.toFixed(0)}`
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

export function formatNumber(value: number, short = false): string {
  if (short) {
    if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
    if (Math.abs(value) >= 1_000)     return `${(value / 1_000).toFixed(1)}K`
    return Math.round(value).toLocaleString()
  }
  return Math.round(value).toLocaleString('en-US')
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`
}

export function formatScore(value: number): string {
  return value.toFixed(1)
}

export function formatChange(pct: number): string {
  const sign = pct >= 0 ? '+' : ''
  return `${sign}${pct.toFixed(1)}%`
}

export function formatDate(dateStr: string, fmt: 'short' | 'medium' | 'long' = 'medium'): string {
  const date = new Date(dateStr)
  if (fmt === 'short')  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  if (fmt === 'medium') return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })
}

export function formatAxisDate(dateStr: string, granularity: 'daily' | 'weekly' | 'monthly'): string {
  const date = new Date(dateStr)
  if (granularity === 'monthly') return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
  if (granularity === 'weekly')  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ─── RAG Status ───────────────────────────────────────────

export type RAGStatus = 'green' | 'amber' | 'red'

export function getRagStatus(
  value: number,
  target: number,
  warningPct: number,
  criticalPct: number,
  higherIsBetter: boolean
): RAGStatus {
  const diff = higherIsBetter
    ? (value - target) / target * 100
    : (target - value) / target * 100

  if (diff <= -criticalPct) return 'red'
  if (diff <= -warningPct)  return 'amber'
  return 'green'
}

export function getTrendDirection(current: number, prior: number): 'up' | 'down' | 'flat' {
  const diff = (current - prior) / Math.abs(prior || 1) * 100
  if (diff > 0.5)  return 'up'
  if (diff < -0.5) return 'down'
  return 'flat'
}
