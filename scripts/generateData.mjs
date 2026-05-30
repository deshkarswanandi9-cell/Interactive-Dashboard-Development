// ─────────────────────────────────────────────────────────
//  Synthetic Data Generator
//  Run: node scripts/generateData.mjs
//  Outputs: src/data/synthetic/*.json
// ─────────────────────────────────────────────────────────
import { writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_DIR = join(__dirname, '..', 'src', 'data', 'synthetic')
mkdirSync(OUT_DIR, { recursive: true })

// ── Seeded pseudo-random (LCG, seed=42) ──────────────────
let seed = 42
function rand() {
  seed = (seed * 1664525 + 1013904223) & 0xffffffff
  return (seed >>> 0) / 0xffffffff
}
function randBetween(min, max) { return min + rand() * (max - min) }
function randNorm(mean, std) {
  // Box-Muller
  const u = 1 - rand(), v = rand()
  return mean + std * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

// ── Date helpers ─────────────────────────────────────────
function addDays(date, n) {
  const d = new Date(date); d.setDate(d.getDate() + n); return d
}
function toISO(date) { return date.toISOString().slice(0, 10) }
const START = new Date('2024-01-01')
const DAYS  = 730

// ── Segments / Metrics ───────────────────────────────────
const SEGMENTS = [
  { segment: 'region',  segment_value: 'APAC',     parent: null,     icon: '🌏', color_hex: '#6D28D9' },
  { segment: 'region',  segment_value: 'EMEA',     parent: null,     icon: '🌍', color_hex: '#059669' },
  { segment: 'region',  segment_value: 'Americas',  parent: null,     icon: '🌎', color_hex: '#D97706' },
  { segment: 'product', segment_value: 'Mobile App',parent: null,     icon: '📱', color_hex: '#0EA5E9' },
  { segment: 'product', segment_value: 'Web App',   parent: null,     icon: '🖥️', color_hex: '#F43F5E' },
  { segment: 'channel', segment_value: 'Email',     parent: null,     icon: '📧', color_hex: '#8B5CF6' },
  { segment: 'channel', segment_value: 'Organic',   parent: null,     icon: '🌱', color_hex: '#10B981' },
]

const METRIC_BASES = {
  revenue:         { base: 45000, std: 3000,  trend: 0.0008 },
  dau:             { base: 12000, std: 800,   trend: 0.0005 },
  conversion_rate: { base: 3.2,   std: 0.3,   trend: 0.0001 },
  churn_rate:      { base: 2.1,   std: 0.2,   trend: -0.00005 },
  nps:             { base: 42,    std: 3,     trend: 0.00008 },
}

const TARGET_MULTIPLIER = { revenue: 1.1, dau: 1.08, conversion_rate: 1.05, churn_rate: 0.9, nps: 1.05 }
const SEGMENT_WEIGHT = {
  'APAC': 0.30, 'EMEA': 0.28, 'Americas': 0.42,
  'Mobile App': 0.55, 'Web App': 0.45,
  'Email': 0.35, 'Organic': 0.65,
}

// Injected anomalies: [dayIndex, metricName, segmentValue, multiplier]
const ANOMALIES = [
  [180, 'revenue',  'Americas',  0.35],  // day 180 revenue crash
  [420, 'dau',      'Mobile App', 2.8],  // day 420 DAU spike
]

// ── Generate metrics_timeseries ───────────────────────────
const timeseries = []
const metricsToGenerate = Object.keys(METRIC_BASES)
const segsToGenerate    = SEGMENTS.slice(0, 4) // 4 representative segments → 5×4=20 combos

for (let d = 0; d < DAYS; d++) {
  const date   = toISO(addDays(START, d))
  const dayOfWeek  = addDays(START, d).getDay()
  const dayOfYear  = d % 365
  const weekdayFactor = [0.75, 1.0, 1.05, 1.08, 1.07, 0.9, 0.65][dayOfWeek]
  const seasonFactor  = 1 + 0.12 * Math.sin((2 * Math.PI * dayOfYear) / 365 - Math.PI / 2)

  for (const metric of metricsToGenerate) {
    const { base, std, trend } = METRIC_BASES[metric]
    const trendFactor = 1 + trend * d

    for (const seg of segsToGenerate) {
      const segWeight = SEGMENT_WEIGHT[seg.segment_value] ?? 1
      let value = randNorm(base * segWeight * weekdayFactor * seasonFactor * trendFactor, std * segWeight)

      // Churn goes slightly opposite to weekday trend
      if (metric === 'churn_rate') value = Math.max(0.5, Math.abs(value))
      if (metric === 'nps')        value = Math.min(100, Math.max(-100, value))
      if (metric === 'conversion_rate') value = Math.max(0.5, value)
      if (metric === 'revenue')    value = Math.max(1000, value)
      if (metric === 'dau')        value = Math.max(100, Math.round(value))

      const target = value * (TARGET_MULTIPLIER[metric] ?? 1.1)

      // Inject anomaly?
      let is_anomaly = false
      for (const [ad, am, av, mult] of ANOMALIES) {
        if (d === ad && metric === am && seg.segment_value === av) {
          value *= mult
          is_anomaly = true
        }
      }

      // YoY change (simulated — prior year base without trend)
      const priorYearValue = base * segWeight * weekdayFactor * seasonFactor
      const yoy_change_pct = ((value - priorYearValue) / priorYearValue) * 100

      timeseries.push({
        date,
        metric_name: metric,
        value: Math.round(value * 100) / 100,
        target: Math.round(target * 100) / 100,
        segment: seg.segment,
        segment_value: seg.segment_value,
        yoy_change_pct: Math.round(yoy_change_pct * 100) / 100,
        is_anomaly,
      })
    }
  }
}

writeFileSync(join(OUT_DIR, 'metrics_timeseries.json'), JSON.stringify(timeseries, null, 0))
console.log(`✅ metrics_timeseries.json — ${timeseries.length} rows`)

// ── Generate events ───────────────────────────────────────
const events = [
  { event_id:'EVT001', date:'2024-02-14', label:'Valentine Campaign',      description:'Email and social campaign for Valentine\'s Day promotions.',          impact:'positive', affects:'revenue,conversion_rate' },
  { event_id:'EVT002', date:'2024-03-21', label:'Platform Outage',         description:'3-hour outage affecting web app and API endpoints.',                   impact:'negative', affects:'dau,revenue' },
  { event_id:'EVT003', date:'2024-05-01', label:'Mobile App v3 Launch',    description:'Major app redesign with new onboarding flow.',                         impact:'positive', affects:'dau,conversion_rate,nps' },
  { event_id:'EVT004', date:'2024-06-29', label:'Revenue Drop Investigation',description:'Anomaly detected: Americas revenue fell 65%. Root cause: billing bug.',impact:'negative', affects:'revenue' },
  { event_id:'EVT005', date:'2024-08-15', label:'Q3 Sales Push',           description:'Sales team incentive program launched across all regions.',            impact:'positive', affects:'revenue,conversion_rate' },
  { event_id:'EVT006', date:'2024-10-01', label:'Pricing Update',          description:'10% price increase across all paid tiers.',                            impact:'positive', affects:'revenue,churn_rate' },
  { event_id:'EVT007', date:'2024-11-29', label:'Black Friday Campaign',   description:'Annual Black Friday promotional period — 40% discount on annual plans.',impact:'positive', affects:'revenue,dau,conversion_rate' },
  { event_id:'EVT008', date:'2025-01-15', label:'DAU Spike Investigation', description:'Unusual 2.8x DAU spike on Mobile App. Traced to viral social media post.',impact:'positive', affects:'dau,nps' },
]
writeFileSync(join(OUT_DIR, 'events.json'), JSON.stringify(events, null, 2))
console.log(`✅ events.json — ${events.length} events`)

// ── Generate targets ──────────────────────────────────────
const targets = metricsToGenerate.flatMap(metric => [
  { metric_name: metric, period: 'daily',     target_value: METRIC_BASES[metric].base, warning_pct: 10, critical_pct: 20, owner: 'Finance' },
  { metric_name: metric, period: 'monthly',   target_value: METRIC_BASES[metric].base * 30, warning_pct: 10, critical_pct: 20, owner: 'Finance' },
  { metric_name: metric, period: 'quarterly', target_value: METRIC_BASES[metric].base * 90, warning_pct: 10, critical_pct: 20, owner: 'Finance' },
])
writeFileSync(join(OUT_DIR, 'targets.json'), JSON.stringify(targets, null, 2))
console.log(`✅ targets.json — ${targets.length} target rows`)

// ── Generate dimensions ───────────────────────────────────
writeFileSync(join(OUT_DIR, 'dimensions.json'), JSON.stringify(SEGMENTS, null, 2))
console.log(`✅ dimensions.json — ${SEGMENTS.length} dimensions`)

console.log('\n🎉 Synthetic data generation complete!')
