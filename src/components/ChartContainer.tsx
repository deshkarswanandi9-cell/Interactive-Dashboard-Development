import React, { useState, useEffect } from 'react'
import { Maximize2, Minimize2, Info, HelpCircle } from 'lucide-react'
import { ExportButton } from './ExportButton'
import { STRINGS } from '../locale/strings'

export interface ChartContainerProps {
  title: string
  description?: string
  isLoading?: boolean
  isEmpty?: boolean
  csvData?: any[]
  csvHeaders?: string[]
  children: React.ReactNode
}

export const ChartContainer: React.FC<ChartContainerProps> = ({
  title,
  description,
  isLoading = false,
  isEmpty = false,
  csvData,
  csvHeaders,
  children,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showInfo, setShowInfo] = useState(false)
  const chartId = React.useId().replace(/:/g, '')

  // Escape key handler to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isFullscreen])

  // Disable scroll when fullscreen is active
  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isFullscreen])

  const containerClasses = isFullscreen
    ? 'fixed inset-0 z-50 p-6 bg-light-bg dark:bg-dark-bg flex flex-col gap-4 overflow-hidden w-full h-full'
    : 'relative flex flex-col bg-white dark:bg-dark-card border border-light-border dark:border-dark-border rounded-card p-5 shadow-card hover:shadow-md hover:border-brand/20 transition-all duration-300 min-h-[350px] w-full'

  return (
    <div id={chartId} className={containerClasses}>
      {/* Chart Header */}
      <div className="flex justify-between items-start mb-3 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 rounded-full bg-brand shrink-0" />
            <h3 className="font-bold text-sm tracking-tight text-light-textPrimary dark:text-dark-textPrimary">
              {title}
            </h3>
            {description && (
              <button
                onClick={() => setShowInfo(!showInfo)}
                className="text-neutral dark:text-neutral/80 hover:text-light-textPrimary dark:hover:text-dark-textPrimary transition-colors focus:outline-none"
                aria-label="Toggle chart description"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            )}
          </div>
          {showInfo && description && (
            <p className="text-xs text-neutral dark:text-neutral/80 mt-1 animate-fade-in bg-neutral-50 dark:bg-dark-bg p-2 rounded border border-light-border dark:border-dark-border">
              {description}
            </p>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <ExportButton
            elementId={chartId}
            fileName={title.toLowerCase().replace(/\s+/g, '-')}
            csvData={csvData}
            csvHeaders={csvHeaders}
          />
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded hover:bg-neutral-50 dark:hover:bg-dark-border text-neutral dark:text-neutral/80 hover:text-light-textPrimary dark:hover:text-dark-textPrimary transition-colors focus:outline-none focus:ring-1 focus:ring-brand"
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative flex flex-col justify-center min-h-[280px]">
        {isLoading && (
          <div className="absolute inset-0 flex flex-col justify-center items-center bg-white/70 dark:bg-dark-card/70 z-10 rounded">
            <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin mb-2" />
            <span className="text-xs font-semibold text-neutral dark:text-neutral-400">
              {STRINGS.charts.loading}
            </span>
          </div>
        )}

        {!isLoading && isEmpty && (
          <div className="flex flex-col items-center justify-center text-center p-8 bg-neutral-50/50 dark:bg-dark-bg/30 rounded border border-dashed border-light-border dark:border-dark-border h-full">
            <Info className="w-8 h-8 text-neutral dark:text-neutral-500 mb-2" />
            <h4 className="text-sm font-semibold text-light-textPrimary dark:text-dark-textPrimary">
              No Data Available
            </h4>
            <p className="text-xs text-neutral dark:text-neutral/80 mt-1 max-w-[280px]">
              {STRINGS.charts.noData}
            </p>
          </div>
        )}

        {!isLoading && !isEmpty && (
          <div className="flex-1 w-full h-full min-h-[280px] overflow-hidden">
            {children}
          </div>
        )}
      </div>
    </div>
  )
}
