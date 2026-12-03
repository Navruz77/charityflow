// Turns a saved calculation's engine inputs (integer cents, numbers) back
// into the calculator's form text, so "Start from this calculation" can
// open it for editing. It is the reverse of buildEngineInputs() in
// src/hooks/useZakatForm.js: feeding the result back through that gives
// the same inputs. Anything missing or of the wrong type becomes blank.
import {
  DEBT_FORM_FIELDS,
  emptyBusiness,
  emptyCrypto,
  emptyRealEstate,
  emptyRental,
  emptyRetirement,
  emptySecurity,
  emptyUnpaidYear,
  initialFormState,
} from '../hooks/useZakatForm.js'

const isCents = (v) => Number.isSafeInteger(v) && v > 0

// 300000 -> "3000.00". Zero, blank or anything odd -> "" (blank means $0).
export function centsToText(v) {
  if (!isCents(v)) return ''
  return `${Math.floor(v / 100)}.${String(v % 100).padStart(2, '0')}`
}

// Grams and percentages are plain numbers: 51 -> "51", 12.5 -> "12.5".
function numberToText(v) {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? String(v) : ''
}

// A percentage keeps an explicit 0 (0% is not the same as "use the default").
function percentToText(v) {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100 ? String(v) : ''
}

const oneOf = (v, allowed, fallback) => (allowed.includes(v) ? v : fallback)

// A list from a saved calculation, or one empty row if it has none (the
// calculator always shows at least one row on a list step).
function list(saved, empty, convert) {
  const items = Array.isArray(saved) ? saved.filter((x) => x && typeof x === 'object') : []
  return items.length > 0 ? items.map(convert) : [empty()]
}

export function formFromSavedInputs(inputs) {
  const i = inputs && typeof inputs === 'object' ? inputs : {}
  const form = initialFormState()
  const metal = (m) => ({
    grams: numberToText(m?.grams),
    valueCents: m?.valueCents === null || m?.valueCents === undefined ? '' : isCents(m.valueCents) ? centsToText(m.valueCents) : '0.00',
  })

  form.cashCents = centsToText(i.cashCents)
  form.savingsCents = centsToText(i.savingsCents)
  form.gold = metal(i.gold)
  form.silver = metal(i.silver)
  form.securities = list(i.securities, emptySecurity, (s) => ({
    valueCents: centsToText(s.valueCents),
    purpose: oneOf(s.purpose, ['trade', 'longTerm'], 'longTerm'),
    countInFull: s.countInFull === true,
    zakatableSharePct: percentToText(s.zakatableSharePct),
  }))
  form.crypto = list(i.crypto, emptyCrypto, (c) => ({
    valueCents: centsToText(c.valueCents),
    purpose: oneOf(c.purpose, ['trade', 'longTerm'], 'longTerm'),
  }))
  form.realEstateForSale = list(i.realEstateForSale, emptyRealEstate, (p) => ({ valueCents: centsToText(p.valueCents) }))
  form.rentals = list(i.rentals, emptyRental, (r) => ({
    rentCollectedUnspentCents: centsToText(r.rentCollectedUnspentCents),
    expensesPaidCents: centsToText(r.expensesPaidCents),
  }))
  form.businesses = list(i.businesses, emptyBusiness, (b) => ({
    ownershipPct: percentToText(b.ownershipPct),
    cashCents: centsToText(b.cashCents),
    inventoryCents: centsToText(b.inventoryCents),
    receivablesCents: centsToText(b.receivablesCents),
    liabilitiesCents: centsToText(b.liabilitiesCents),
  }))
  form.retirement = list(i.retirement, emptyRetirement, (r) => ({
    vestedBalanceCents: centsToText(r.vestedBalanceCents),
    method: oneOf(r.method, ['annual', 'whenAccessible'], 'whenAccessible'),
    zakatableSharePct: percentToText(r.zakatableSharePct),
    penaltyTaxCents: centsToText(r.penaltyTaxCents),
  }))
  const debts = i.debts && typeof i.debts === 'object' ? i.debts : {}
  form.debts = Object.fromEntries(DEBT_FORM_FIELDS.map((k) => [k, centsToText(debts[k])]))
  form.unpaidZakat = list(i.unpaidZakat, emptyUnpaidYear, (y) => ({ amountCents: centsToText(y.amountCents) }))
  form.nisab = oneOf(i.nisab, ['gold', 'silver'], '')
  form.heldOneLunarYear = typeof i.heldOneLunarYear === 'boolean' ? i.heldOneLunarYear : null
  form.zakatDate = typeof i.zakatDate === 'string' ? i.zakatDate : ''
  return form
}
