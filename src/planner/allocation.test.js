import { describe, expect, it } from 'vitest'
import { allocationSummary, sharePercent, splitEqually } from './allocation.js'

describe('what-if budget split', () => {
  it('splits evenly and gives leftover cents to the first goals', () => {
    expect(splitEqually(20000, ['a', 'b'])).toEqual({ a: 10000, b: 10000 })
    expect(splitEqually(10000, ['a', 'b', 'c'])).toEqual({ a: 3334, b: 3333, c: 3333 })
  })
  it('the shares always add up to the budget exactly', () => {
    const shares = splitEqually(12345, ['a', 'b', 'c', 'd', 'e', 'f', 'g'])
    expect(Object.values(shares).reduce((s, c) => s + c, 0)).toBe(12345)
  })
  it('a zero budget or no goals gives zero shares', () => {
    expect(splitEqually(0, ['a', 'b'])).toEqual({ a: 0, b: 0 })
    expect(splitEqually(5000, [])).toEqual({})
  })
  it('reports allocated, remaining and over budget', () => {
    expect(allocationSummary(20000, { a: 5000, b: 5000 })).toEqual({ allocatedCents: 10000, remainingCents: 10000, overBudget: false })
    expect(allocationSummary(20000, { a: 20000 })).toEqual({ allocatedCents: 20000, remainingCents: 0, overBudget: false })
    expect(allocationSummary(20000, { a: 15000, b: 7550 })).toEqual({ allocatedCents: 22550, remainingCents: -2550, overBudget: true })
  })
  it('share percentage has one decimal and handles a zero budget', () => {
    expect(sharePercent(3333, 10000)).toBe(33.3)
    expect(sharePercent(10000, 10000)).toBe(100)
    expect(sharePercent(500, 0)).toBe(0)
  })
})
