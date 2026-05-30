import React, { useState } from 'react'
import { Download, FileSpreadsheet, Image as ImageIcon, Link2, FileText, Check } from 'lucide-react'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import { STRINGS } from '../locale/strings'

export interface ExportButtonProps {
  elementId?: string // HTML Element to export (for PNG/PDF)
  fileName?: string
  csvData?: Record<string, string | number | boolean | null | undefined>[] // Raw/filtered data to export as CSV
  csvHeaders?: string[]
}

export const ExportButton: React.FC<ExportButtonProps> = ({
  elementId,
  fileName = 'dashboard-report',
  csvData,
  csvHeaders,
}) => {
  const [copied, setCopied] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const handleShareURL = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const exportPNG = async () => {
    if (!elementId) return
    const el = document.getElementById(elementId)
    if (!el) return

    setIsExporting(true)
    try {
      const canvas = await html2canvas(el, {
        scale: 2, // high quality
        useCORS: true,
        backgroundColor: document.documentElement.classList.contains('dark') ? '#111827' : '#F9FAFB',
      })
      const link = document.createElement('a')
      link.download = `${fileName}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (err) {
      console.error('PNG export failed', err)
    } finally {
      setIsExporting(false)
    }
  }

  const exportPDF = async () => {
    if (!elementId) return
    const el = document.getElementById(elementId)
    if (!el) return

    setIsExporting(true)
    try {
      const canvas = await html2canvas(el, {
        scale: 1.5,
        useCORS: true,
        backgroundColor: document.documentElement.classList.contains('dark') ? '#111827' : '#F9FAFB',
      })
      const imgData = canvas.toDataURL('image/png')
      
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height],
      })
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height)
      pdf.save(`${fileName}.pdf`)
    } catch (err) {
      console.error('PDF export failed', err)
    } finally {
      setIsExporting(false)
    }
  }

  const exportCSV = () => {
    if (!csvData || csvData.length === 0) return

    const headers = csvHeaders || Object.keys(csvData[0])
    const csvRows = [
      headers.join(','), // Header row
      ...csvData.map(row => 
        headers.map(header => {
          const val = row[header]
          // escape quotes
          const escaped = String(val === null || val === undefined ? '' : val).replace(/"/g, '""')
          return `"${escaped}"`
        }).join(',')
      )
    ]

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `${fileName}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-dark-card border border-light-border dark:border-dark-border hover:bg-neutral-50 dark:hover:bg-dark-border text-neutral dark:text-neutral/80 hover:text-light-textPrimary dark:hover:text-dark-textPrimary rounded text-sm font-semibold transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 dark:focus:ring-offset-dark-bg"
        aria-label="Export options"
      >
        <Download className="w-4 h-4" />
        <span>Export</span>
      </button>

      {dropdownOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setDropdownOpen(false)}
          />
          <div className="absolute right-0 mt-1.5 w-44 rounded-md shadow-lg bg-white dark:bg-dark-card border border-light-border dark:border-dark-border ring-1 ring-black ring-opacity-5 z-20 focus:outline-none">
            <div className="py-1">
              {elementId && (
                <>
                  <button
                    onClick={() => { exportPNG(); setDropdownOpen(false); }}
                    disabled={isExporting}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral hover:bg-neutral-50 dark:text-neutral/80 dark:hover:bg-dark-border hover:text-light-textPrimary dark:hover:text-dark-textPrimary text-left"
                  >
                    <ImageIcon className="w-4 h-4 text-purple-500" />
                    <span>{isExporting ? 'Generating…' : STRINGS.export.exportPNG}</span>
                  </button>
                  <button
                    onClick={() => { exportPDF(); setDropdownOpen(false); }}
                    disabled={isExporting}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral hover:bg-neutral-50 dark:text-neutral/80 dark:hover:bg-dark-border hover:text-light-textPrimary dark:hover:text-dark-textPrimary text-left"
                  >
                    <FileText className="w-4 h-4 text-red-500" />
                    <span>{isExporting ? 'Generating…' : STRINGS.export.exportPDF}</span>
                  </button>
                </>
              )}

              {csvData && (
                <button
                  onClick={() => { exportCSV(); setDropdownOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral hover:bg-neutral-50 dark:text-neutral/80 dark:hover:bg-dark-border hover:text-light-textPrimary dark:hover:text-dark-textPrimary text-left"
                >
                  <FileSpreadsheet className="w-4 h-4 text-green-500" />
                  <span>{STRINGS.export.exportCSV}</span>
                </button>
              )}

              <button
                onClick={() => { handleShareURL(); setDropdownOpen(false); }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral hover:bg-neutral-50 dark:text-neutral/80 dark:hover:bg-dark-border hover:text-light-textPrimary dark:hover:text-dark-textPrimary text-left border-t border-light-border dark:border-dark-border mt-1 pt-2"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-green-500" />
                    <span className="text-green-500 font-medium">{STRINGS.export.copied}</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4 text-blue-500" />
                    <span>{STRINGS.export.shareURL}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
