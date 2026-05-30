import { describe, test, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { KPICard } from '../components/KPICard'
import { MemoryRouter } from 'react-router-dom'

describe('KPICard Component', () => {
  test('renders KPI current value, prior value comparison, and label details', () => {
    render(
      <MemoryRouter>
        <KPICard
          metricId="revenue"
          currentValue={50000}
          priorValue={40000}
          targetValue={48000}
          sparklineData={[10, 20, 30, 40, 50]}
        />
      </MemoryRouter>
    )

    // Check metric short label
    expect(screen.getByText('Revenue')).toBeInTheDocument()

    // Check formatted value ($50.0K in short form)
    expect(screen.getByText('$50.0K')).toBeInTheDocument()

    // Check target value display
    expect(screen.getByText(/Target: \$48\.0K/)).toBeInTheDocument()

    // Check prior comparison percent change (+25.0% vs prior)
    expect(screen.getByText('+25.0% vs prior')).toBeInTheDocument()
  })
})
