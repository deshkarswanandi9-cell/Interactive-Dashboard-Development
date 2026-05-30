// ─────────────────────────────────────────────────────────
//  Theme Configuration — light/dark palette tokens
// ─────────────────────────────────────────────────────────

export interface ThemePalette {
  bg: string
  card: string
  border: string
  textPrimary: string
  textSecondary: string
  textMuted: string
  navBg: string
  navBorder: string
  navActive: string
  inputBg: string
  inputBorder: string
  tooltipBg: string
  tooltipText: string
  skeletonBase: string
  skeletonHighlight: string
}

export const LIGHT_THEME: ThemePalette = {
  bg:               '#F9FAFB',
  card:             '#FFFFFF',
  border:           '#E5E7EB',
  textPrimary:      '#111827',
  textSecondary:    '#374151',
  textMuted:        '#6B7280',
  navBg:            '#FFFFFF',
  navBorder:        '#E5E7EB',
  navActive:        '#6366F1',
  inputBg:          '#FFFFFF',
  inputBorder:      '#D1D5DB',
  tooltipBg:        '#1F2937',
  tooltipText:      '#F9FAFB',
  skeletonBase:     '#E5E7EB',
  skeletonHighlight:'#F3F4F6',
}

export const DARK_THEME: ThemePalette = {
  bg:               '#111827',
  card:             '#1F2937',
  border:           '#374151',
  textPrimary:      '#F9FAFB',
  textSecondary:    '#E5E7EB',
  textMuted:        '#9CA3AF',
  navBg:            '#1F2937',
  navBorder:        '#374151',
  navActive:        '#818CF8',
  inputBg:          '#374151',
  inputBorder:      '#4B5563',
  tooltipBg:        '#111827',
  tooltipText:      '#F9FAFB',
  skeletonBase:     '#374151',
  skeletonHighlight:'#4B5563',
}

export const RAG_COLORS = {
  green: '#059669',
  amber: '#D97706',
  red:   '#DC2626',
  greenBg: '#D1FAE5',
  amberBg: '#FEF3C7',
  redBg:   '#FEE2E2',
}
