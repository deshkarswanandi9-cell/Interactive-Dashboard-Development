import React, { useState } from 'react'
import { STRINGS } from '../locale/strings'
import { Settings as SettingsIcon, Save, RefreshCcw, Check, Sparkles } from 'lucide-react'

interface SettingsProps {
  theme: 'light' | 'dark'
  toggleTheme: () => void
  setTheme: (t: 'light' | 'dark') => void
}

export const Settings: React.FC<SettingsProps> = ({
  theme,
  setTheme,
}) => {
  const [anomalyMethod, setAnomalyMethod] = useState<'zscore' | 'iqr'>(() => {
    return (localStorage.getItem('default-anomaly-method') as 'zscore' | 'iqr') || 'zscore'
  })
  
  const [dateFormat, setDateFormat] = useState<string>(() => {
    return localStorage.getItem('default-date-format') || 'medium'
  })

  const [language, setLanguage] = useState<string>('en')
  const [saved, setSaved] = useState(false)
  const [resetFinished, setResetFinished] = useState(false)

  const handleSave = () => {
    localStorage.setItem('default-anomaly-method', anomalyMethod)
    localStorage.setItem('default-date-format', dateFormat)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleClearCache = () => {
    // Clear custom settings except theme
    localStorage.removeItem('resolved-anomalies')
    localStorage.removeItem('default-anomaly-method')
    localStorage.removeItem('default-date-format')
    setAnomalyMethod('zscore')
    setDateFormat('medium')
    setResetFinished(true)
    setTimeout(() => setResetFinished(false), 2000)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Configuration Header Card */}
      <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card p-5 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-brand-50 dark:bg-brand/10 flex items-center justify-center text-brand shrink-0">
          <SettingsIcon className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-light-textPrimary dark:text-dark-textPrimary uppercase tracking-wider">
            {STRINGS.pages.settings.title}
          </h2>
          <p className="text-xs text-neutral dark:text-neutral/80 mt-0.5">
            Configure system configurations, custom metrics defaults, and localization options.
          </p>
        </div>
      </div>

      {/* Main Settings Form */}
      <div className="bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card p-6 shadow-card space-y-5">
        
        {/* Appearance Theme Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-light-textPrimary dark:text-dark-textPrimary uppercase tracking-wider">
            {STRINGS.settings.theme}
          </label>
          <div className="grid grid-cols-2 gap-3 text-sm font-semibold">
            <button
              onClick={() => setTheme('light')}
              className={`px-4 py-3 rounded border text-center transition-all ${
                theme === 'light'
                  ? 'border-brand bg-brand/5 text-brand'
                  : 'border-light-border dark:border-dark-border bg-white dark:bg-dark-card hover:bg-neutral-50 dark:hover:bg-dark-border text-neutral hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
              }`}
            >
              ☀️ {STRINGS.settings.themeLight}
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`px-4 py-3 rounded border text-center transition-all ${
                theme === 'dark'
                  ? 'border-brand bg-brand/5 text-brand'
                  : 'border-light-border dark:border-dark-border bg-white dark:bg-dark-card hover:bg-neutral-50 dark:hover:bg-dark-border text-neutral hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
              }`}
            >
              🌙 {STRINGS.settings.themeDark}
            </button>
          </div>
        </div>

        <hr className="border-light-border dark:border-dark-border" />

        {/* Anomaly Method Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-light-textPrimary dark:text-dark-textPrimary uppercase tracking-wider">
            {STRINGS.settings.anomalyMethod}
          </label>
          <select
            value={anomalyMethod}
            onChange={(e) => setAnomalyMethod(e.target.value as 'zscore' | 'iqr')}
            className="w-full px-3 py-2 border border-light-border dark:border-dark-border rounded bg-white dark:bg-dark-card text-xs text-light-textPrimary dark:text-dark-textPrimary focus:outline-none focus:ring-1 focus:ring-brand font-semibold"
          >
            <option value="zscore">Z-Score Method (threshold values exceed |z| &gt; 2.5)</option>
            <option value="iqr">Interquartile Range Method (values outside Q1/Q3 bounds)</option>
          </select>
        </div>

        <hr className="border-light-border dark:border-dark-border" />

        {/* Date Format Configuration */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-light-textPrimary dark:text-dark-textPrimary uppercase tracking-wider">
            {STRINGS.settings.dateFormat}
          </label>
          <div className="flex bg-neutral-100 dark:bg-dark-bg p-0.5 rounded border border-light-border dark:border-dark-border text-sm">
            {[
              { val: 'short', label: 'Short (e.g. Dec 31)' },
              { val: 'medium', label: 'Medium (e.g. Dec 31, 2025)' },
              { val: 'long', label: 'Long (e.g. Wed, December 31, 2025)' },
            ].map((opt) => (
              <button
                key={opt.val}
                onClick={() => setDateFormat(opt.val)}
                className={`flex-1 px-3 py-1.5 font-semibold rounded text-xs transition-colors ${
                  dateFormat === opt.val
                    ? 'bg-white dark:bg-dark-card text-brand shadow-sm'
                    : 'text-neutral hover:text-light-textPrimary dark:hover:text-dark-textPrimary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <hr className="border-light-border dark:border-dark-border" />

        {/* Language Preferences */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-light-textPrimary dark:text-dark-textPrimary uppercase tracking-wider">
            {STRINGS.settings.language}
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled
            className="w-full px-3 py-2 border border-light-border dark:border-dark-border rounded bg-white dark:bg-dark-card text-xs text-light-textPrimary dark:text-dark-textPrimary opacity-60 cursor-not-allowed font-semibold"
          >
            <option value="en">English (United States) — Active</option>
            <option value="es">Español (Coming Soon)</option>
            <option value="de">Deutsch (Coming Soon)</option>
          </select>
        </div>

        <hr className="border-light-border dark:border-dark-border" />

        {/* Buttons / Actions */}
        <div className="flex justify-between items-center pt-2">
          <button
            onClick={handleClearCache}
            className="flex items-center gap-1.5 px-3 py-2 border border-dashed border-red-200 dark:border-red-900/60 rounded text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            <span>{resetFinished ? 'Cache Cleared!' : 'Reset App Cache'}</span>
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-brand text-white hover:bg-brand-600 rounded text-xs font-bold shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-dark-bg"
          >
            {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saved ? STRINGS.settings.saved : STRINGS.settings.save}</span>
          </button>
        </div>
      </div>

      {/* Bonus / Extended Features Box */}
      <div className="bg-gradient-to-r from-brand-600 to-indigo-600 border border-brand/20 rounded-card p-5 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10 text-[100px] select-none font-bold">
          ⚡
        </div>
        <div className="flex items-start gap-3.5">
          <div className="bg-white/10 p-2 rounded-lg backdrop-blur shrink-0 mt-0.5">
            <Sparkles className="w-5 h-5 text-amber-300" />
          </div>
          <div className="space-y-1">
            <h3 className="font-extrabold text-sm tracking-wide uppercase">Upgrade to Premium Analytics</h3>
            <p className="text-xs text-white/80 leading-relaxed max-w-[450px]">
              Unlock WebSocket streaming live feeds, multi-user shared dashboard canvas, automatic regression projections overlays, and root-cause alert triggers!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
