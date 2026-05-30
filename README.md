# MetricsFlow Interactive Dashboard

A state-of-the-art, fully interactive executive dashboard system built using React 18, Vite, Recharts, Tailwind CSS, and TanStack Query. Designed to present actionable business insights, trace key metric trends, compare segment distributions, and alert stakeholders to anomalous shifts.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have **Node.js v18+** and **npm v9+** installed.

### Setup and Running
1. **Scaffold / Install dependencies**:
   ```bash
   npm install
   ```
2. **Generate / Update Synthetic Datasets**:
   The dashboard includes a script to regenerate 730 days of daily logs (14,600 data rows) containing realistic trends, seasonality, anomalies, and campaigns:
   ```bash
   node scripts/generateData.mjs
   ```
3. **Launch Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. **Run Unit Tests**:
   ```bash
   npx vitest run
   ```

---

## 📂 Project Architecture

```
dashboard-app/
  ├── config/
  │   ├── metrics.config.ts     # Single source of truth for metric units, owners, colors, thresholds
  │   └── theme.config.ts       # Light/dark color palette tokens
  ├── scripts/
  │   └── generateData.mjs      # Seeded synthetic dataset generator (LCG, random_state=42)
  ├── src/
  │   ├── components/
  │   │   ├── charts/
  │   │   │   ├── LineChart.tsx # Multi-series plot with YoY comparison, moving avg & anomalies
  │   │   │   ├── BarChart.tsx  # Vertical/horizontal stacked/grouped comparisons
  │   │   │   ├── DonutChart.tsx# Contribution percentages with responsive custom legends
  │   │   │   ├── HeatmapChart.tsx # Calendar segment × month matrices
  │   │   │   ├── ScatterChart.tsx # Correlation bubbles (X/Y metrics + Z radius size)
  │   │   │   ├── AreaChart.tsx # Residual target deviations plot
  │   │   │   └── FunnelChart.tsx # Lead-to-paid conversion levels
  │   │   ├── KPICard.tsx       # Live status tile with trend arrows, mini sparkline & RAG status
  │   │   ├── FilterBar.tsx     # Global control panel for dates, metrics, segments & toggles
  │   │   ├── ChartContainer.tsx# Title headers, expand toggles, skeletons, info popups & local exports
  │   │   └── ExportButton.tsx  # One-click PNG (html2canvas), PDF (jsPDF), and CSV generators
  │   ├── hooks/
  │   │   ├── useTheme.ts       # Light/Dark mode localStorage toggle state
  │   │   ├── useFilters.ts     # Global states synced with browser URL search parameters
  │   │   └── useMetrics.ts     # TanStack Query mock fetching and caching loaders
  │   ├── locale/
  │   │   └── strings.ts        # Locale constants for clean localized content translation
  │   ├── utils/
  │   │   ├── anomalyDetect.ts  # Rolling Z-score and interquartile range (IQR) detection logic
  │   │   ├── dataTransform.ts  # Period aggregations, granularity groupings, rolling averages
  │   │   └── formatters.ts     # Currency, percentage, score, date, and trend string formatters
  │   ├── App.tsx               # Root router, query clients, and responsive navigation layouts
  │   ├── index.css             # Entry css containing standard fonts and scrollbar tweaks
  │   └── main.tsx              # React mounting root
  └── tailwind.config.ts        # Custom theme extensions (animations, brand tones, layouts)
```

---

## 📊 Data Specifications

The dashboard runs off 4 static JSON datasets (generated inside `src/data/synthetic/`):
- `metrics_timeseries.json`: Core time series with actuals, targets, segments, and anomalies.
- `events.json`: Historic business campaign annotations overlayed on line charts.
- `targets.json`: Metric threshold warnings (amber) and critical limits (red).
- `dimensions.json`: Hierarchies mapping emojis, colors, and segment relationships.

---

## 🛠️ Customization

### 1. Modifying Metrics & Thresholds
To add a new metric or change existing RAG alert thresholds, edit [metrics.config.ts](file:///c:/Users/Swanandi%20Deshkar/.antigravity/Interactive%20Dashboard%20Development/config/metrics.config.ts):
```typescript
export const METRICS = {
  revenue: {
    id: 'revenue',
    label: 'Total Revenue',
    format: 'currency',
    warningPct: 10,  // Trigger amber alert if 10% below target
    criticalPct: 20, // Trigger red alert if 20% below target
    owner: 'Finance',
    icon: '💰'
  }
}
```

### 2. Changing Theme Color Palettes
To alter light/dark color definitions, modify [theme.config.ts](file:///c:/Users/Swanandi%20Deshkar/.antigravity/Interactive%20Dashboard%20Development/config/theme.config.ts):
```typescript
export const LIGHT_THEME = {
  bg: '#F9FAFB',
  card: '#FFFFFF',
  border: '#E5E7EB'
}
```

---

## ✅ Visual Compliance & UX Features
- **Responsive Layout**: Fluid sidebar navigation collapsing on laptops to bottom-tabs on tablets and mobile layouts.
- **URL Sharing**: Changing date pickers, segment limits, or chosen metrics encodes state directly into the browser URL for easy link sharing.
- **Export capabilities**: Download any chart as a high-res PNG image, save full pages as a PDF document, or extract data arrays as a raw CSV sheet.
- **Actionable Log**: Acknowledge/resolve anomalies to dismiss red outlier highlight points in real-time.
