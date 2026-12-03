import { describe, expect, it } from 'vitest'
import { calculateZakat } from '../engine/calculateZakat.js'
import {
  buildEngineInputs,
  emptyBusiness,
  emptyCrypto,
  emptyRealEstate,
  emptyRental,
  emptyRetirement,
  emptySecurity,
  initialFormState,
  isValidFormState,
} from '../hooks/useZakatForm.js'
import { centsToText, formFromSavedInputs } from './savedToForm.js'

const prices = { goldUsdPerGram: 134.34, silverUsdPerGram: 1.96 }
const form = (overrides) => ({ ...initialFormState(), nisab: 'silver', heldOneLunarYear: true, ...overrides })

// What a saved calculation holds: the engine inputs, as stored in JSON.
const savedInputsOf = (f) => JSON.parse(JSON.stringify(buildEngineInputs(f).inputs))

const cases = {
  'B.6: cash and gold priced from grams': form({ cashCents: '3000', gold: { grams: '51', valueCents: '' } }),
  'gold value entered as $0 (not priced from grams)': form({ gold: { grams: '51', valueCents: '0' } }),
  'silver by value, savings, gold nisab': form({ nisab: 'gold', savingsCents: '12,500.75', silver: { grams: '', valueCents: '640.10' } }),
  'securities: long-term default, share 0%, count in full, trading': form({
    securities: [
      { ...emptySecurity(), valueCents: '10000' },
      { ...emptySecurity(), valueCents: '5000', zakatableSharePct: '0' },
      { ...emptySecurity(), valueCents: '4000', countInFull: true },
      { ...emptySecurity(), valueCents: '2500.50', purpose: 'trade' },
    ],
  }),
  'crypto, real estate and rentals': form({
    crypto: [{ ...emptyCrypto(), valueCents: '800', purpose: 'trade' }, { ...emptyCrypto(), valueCents: '900' }],
    realEstateForSale: [{ ...emptyRealEstate(), valueCents: '250000' }],
    rentals: [{ ...emptyRental(), rentCollectedUnspentCents: '3000', expensesPaidCents: '450.25' }],
  }),
  'business with 40% ownership': form({
    businesses: [{ ...emptyBusiness(), ownershipPct: '40', cashCents: '10000', inventoryCents: '5000', receivablesCents: '1200', liabilitiesCents: '800' }],
  }),
  'retirement: annual with share and penalty, and when accessible': form({
    retirement: [
      { ...emptyRetirement(), vestedBalanceCents: '50000', method: 'annual', zakatableSharePct: '75', penaltyTaxCents: '5000' },
      { ...emptyRetirement(), vestedBalanceCents: '20000' },
    ],
  }),
  'all seven debts and two unpaid years': form({
    cashCents: '40000',
    debts: {
      dueNowCents: '100',
      creditCardCents: '2000',
      mortgageNextPrincipalCents: '1500',
      personalLoansCents: '300',
      owedToFamilyCents: '250',
      unpaidTaxesBillsCents: '99.99',
      otherLiabilitiesCents: '1',
    },
    unpaidZakat: [{ amountCents: '3000' }, { amountCents: '125.50' }],
  }),
  'not yet a lunar year, with a Zakat date': form({ cashCents: '20000', heldOneLunarYear: false, zakatDate: '2026-11-08' }),
}

describe('start from a saved calculation: saved inputs -> form -> same inputs', () => {
  for (const [name, original] of Object.entries(cases)) {
    it(name, () => {
      const saved = savedInputsOf(original)
      const reopened = formFromSavedInputs(saved)
      expect(isValidFormState(reopened)).toBe(true)
      const { inputs, localErrors } = buildEngineInputs(reopened)
      expect(localErrors).toEqual([])
      expect(JSON.parse(JSON.stringify(inputs))).toEqual(saved)
      // ...so the Zakat answer is the same too.
      const before = calculateZakat(saved, prices)
      const after = calculateZakat(inputs, prices)
      expect(after.zakatDueCents).toBe(before.zakatDueCents)
      expect(after.status).toBe(before.status)
    })
  }
})

describe('turning saved numbers into form text', () => {
  it('formats cents with two decimals and leaves zero blank', () => {
    expect(centsToText(300000)).toBe('3000.00')
    expect(centsToText(5)).toBe('0.05')
    expect(centsToText(123456789)).toBe('1234567.89')
    expect(centsToText(0)).toBe('')
  })
  it('turns missing or damaged fields into blanks instead of failing', () => {
    const f = formFromSavedInputs({ cashCents: 'lots', debts: null, securities: 'x', nisab: 'platinum', heldOneLunarYear: 'yes' })
    expect(isValidFormState(f)).toBe(true)
    expect(f.cashCents).toBe('')
    expect(f.securities).toHaveLength(1)
    expect(f.nisab).toBe('')
    expect(f.heldOneLunarYear).toBe(null)
    expect(formFromSavedInputs(undefined)).toEqual(initialFormState())
  })
  it('keeps the saved nisab and lunar-year answers', () => {
    const f = formFromSavedInputs({ nisab: 'gold', heldOneLunarYear: false })
    expect(f.nisab).toBe('gold')
    expect(f.heldOneLunarYear).toBe(false)
  })
})
