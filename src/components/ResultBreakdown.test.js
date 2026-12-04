import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { NumbersCard } from './ResultBreakdown.jsx'

describe('NumbersCard', () => {
  it('shows the total due even when there is no unpaid Zakat from previous years', () => {
    const result = {
      totalZakatableCents: 100000,
      debtsSubtracted: {},
      netCents: 100000,
      nisab: { choice: 'Gold', valueCents: 87000 },
      unpaidPriorZakatCents: 0,
      zakatDueCents: 2500,
    }

    const markup = renderToStaticMarkup(createElement(NumbersCard, { result }))

    expect(markup).toContain('Total Zakat due')
  })
})
