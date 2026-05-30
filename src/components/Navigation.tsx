import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BarChart3, TrendingUp, PieChart, AlertTriangle, Settings, Sun, Moon, Zap } from 'lucide-react'
import { STRINGS } from '../locale/strings'

interface NavigationProps {
  theme: 'light' | 'dark'
  toggleTheme: () => void
}

export const Navigation: React.FC<NavigationProps> = ({ theme, toggleTheme }) => {
  const location = useLocation()

  const navItems = [
    { path: '/', label: STRINGS.nav.overview, icon: BarChart3 },
    { path: '/trends', label: STRINGS.nav.trends, icon: TrendingUp },
    { path: '/segments', label: STRINGS.nav.segments, icon: PieChart },
    { path: '/anomalies', label: STRINGS.nav.anomalies, icon: AlertTriangle },
    { path: '/settings', label: STRINGS.nav.settings, icon: Settings },
  ]

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <>
      {/* Sidebar Navigation (Desktop >= 1024px) */}
      <aside className="hidden lg:flex flex-col w-[17rem] fixed inset-y-0 left-0 bg-white dark:bg-dark-card border-r border-light-border dark:border-dark-border shadow-sidebar z-20">
        {/* Logo Section */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-light-border dark:border-dark-border">
          <div className="bg-gradient-to-br from-brand-500 to-brand-700 w-9 h-9 rounded-xl flex items-center justify-center shadow-lg shadow-brand/30">
            <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <span className="font-sans font-extrabold text-[15px] tracking-tight text-light-textPrimary dark:text-dark-textPrimary block leading-none">
              Metrics<span className="text-brand">Flow</span>
            </span>
            <span className="text-[10px] font-semibold text-neutral uppercase tracking-widest mt-1 block">
              Executive Suite
            </span>
          </div>
        </div>

        {/* Links */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <p className="px-4 mb-2 text-section-label text-neutral uppercase">Navigation</p>
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.path)
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-brand/10 text-brand dark:text-brand-300 shadow-sm'
                    : 'text-light-textSecondary dark:text-dark-textSecondary hover:bg-light-bg dark:hover:bg-dark-bg hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
                }`}
              >
                {active && <span className="nav-active-indicator" />}
                <Icon className={`w-[18px] h-[18px] ${active ? 'text-brand' : ''}`} strokeWidth={active ? 2.5 : 2} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* User / Theme footer */}
        <div className="p-4 border-t border-light-border dark:border-dark-border space-y-3">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-light-bg dark:bg-dark-bg">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              SD
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-light-textPrimary dark:text-dark-textPrimary truncate">Swanandi D.</p>
              <p className="text-[10px] text-neutral truncate">Analytics Lead</p>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-light-textSecondary dark:text-dark-textSecondary hover:bg-light-bg dark:hover:bg-dark-bg hover:text-light-textPrimary dark:hover:text-dark-textPrimary transition-all border border-light-border dark:border-dark-border"
          >
            <div className="flex items-center gap-2">
              {theme === 'light' ? (
                <Sun className="w-4 h-4 text-amber-500" />
              ) : (
                <Moon className="w-4 h-4 text-brand-300" />
              )}
              <span>{theme === 'light' ? 'Light Mode' : 'Dark Mode'}</span>
            </div>
            <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 bg-brand/10 text-brand rounded-md">
              {theme}
            </span>
          </button>
        </div>
      </aside>

      {/* Bottom Navigation Bar (Mobile / Tablet < 1024px) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 glass-panel flex items-center justify-around py-2 px-2 z-20 shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.path)
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 py-1.5 rounded-lg text-[10px] font-semibold transition-all ${
                active
                  ? 'text-brand dark:text-brand-300 bg-brand/10'
                  : 'text-neutral'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" strokeWidth={active ? 2.5 : 2} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
