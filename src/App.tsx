import React from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Bell, CalendarDays, Circle } from 'lucide-react'
import { useTheme } from './hooks/useTheme'
import { useFilters } from './hooks/useFilters'
import { useMetrics } from './hooks/useMetrics'
import { Navigation } from './components/Navigation'
import { FilterBar } from './components/FilterBar'
import { Overview } from './pages/Overview'
import { Trends } from './pages/Trends'
import { Segments } from './pages/Segments'
import { Anomalies } from './pages/Anomalies'
import { Settings } from './pages/Settings'
import { STRINGS } from './locale/strings'
import { formatDate } from './utils/formatters'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

const AppContent: React.FC = () => {
  const location = useLocation()
  const { theme, toggleTheme, setTheme } = useTheme()
  const { filters, setFilters, resetFilters } = useFilters()
  const { dimensions, isLoading } = useMetrics()

  const getHeaderInfo = (pathname: string) => {
    if (pathname === '/') return STRINGS.pages.overview
    if (pathname.startsWith('/trends')) return STRINGS.pages.trends
    if (pathname.startsWith('/segments')) return STRINGS.pages.segments
    if (pathname.startsWith('/anomalies')) return STRINGS.pages.anomalies
    if (pathname.startsWith('/settings')) return STRINGS.pages.settings
    return { title: 'Dashboard', subtitle: '' }
  }

  const header = getHeaderInfo(location.pathname)
  const showFilters = !isLoading && dimensions.length > 0 && location.pathname !== '/settings'

  return (
    <div className="min-h-screen dashboard-bg text-light-textPrimary dark:text-dark-textPrimary font-sans antialiased transition-colors duration-300 pb-20 lg:pb-0">
      <Navigation theme={theme} toggleTheme={toggleTheme} />

      <div className="lg:pl-[17rem] flex flex-col min-h-screen">
        <header className="sticky top-0 glass-panel shadow-header py-4 px-6 z-10">
          <div className="flex items-center justify-between gap-4">
            <div className="animate-slide-up">
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand bg-brand/10 px-2 py-0.5 rounded-full">
                  <Circle className="w-2 h-2 fill-brand text-brand animate-pulse-dot" />
                  Live Data
                </span>
              </div>
              <h1 className="text-page-title text-light-textPrimary dark:text-dark-textPrimary">
                {header.title}
              </h1>
              <p className="text-sm text-light-textSecondary dark:text-dark-textSecondary mt-0.5 max-w-xl">
                {header.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-xs font-medium text-light-textSecondary dark:text-dark-textSecondary">
                <CalendarDays className="w-3.5 h-3.5 text-brand" />
                <span>
                  {formatDate(filters.startDate, 'short')} – {formatDate(filters.endDate, 'short')}
                </span>
              </div>
              <button
                className="relative p-2.5 rounded-xl border border-light-border dark:border-dark-border bg-white dark:bg-dark-card text-neutral hover:text-brand hover:border-brand/30 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-danger rounded-full" />
              </button>
            </div>
          </div>
        </header>

        {showFilters && (
          <div className="px-6 pt-5 pb-2 animate-fade-in">
            <FilterBar
              filters={filters}
              setFilters={setFilters}
              resetFilters={resetFilters}
              dimensions={dimensions}
            />
          </div>
        )}

        <main id="dashboard-report" className="flex-1 px-6 pb-8 pt-2 select-text">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/trends" element={<Trends />} />
            <Route path="/segments" element={<Segments />} />
            <Route path="/anomalies" element={<Anomalies />} />
            <Route
              path="/settings"
              element={<Settings theme={theme} toggleTheme={toggleTheme} setTheme={setTheme} />}
            />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AppContent />
      </Router>
    </QueryClientProvider>
  )
}
export { App }
