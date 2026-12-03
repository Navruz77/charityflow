// Rules for the "what-if" budget split on the giving planner. Pure
// functions on integer cents, so they are easy to test. Nothing here is
// saved: the split is only a preview and never changes logged gifts.

// Splits `totalCents` across `ids` as evenly as possible. Leftover cents go
// one each to the first goals, so the shares always add up exactly.
export function splitEqually(totalCents, ids) {
  const shares = {}
  if (ids.length === 0 || !(totalCents > 0)) {
    for (const id of ids) shares[id] = 0
    return shares
  }
  const base = Math.floor(totalCents / ids.length)
  const leftover = totalCents - base * ids.length
  ids.forEach((id, i) => {
    shares[id] = base + (i < leftover ? 1 : 0)
  })
  return shares
}

// Totals for the summary: what is allocated, and what is left (negative
// when the split is over budget).
export function allocationSummary(totalCents, allocations) {
  const allocatedCents = Object.values(allocations).reduce((sum, c) => sum + c, 0)
  const remainingCents = totalCents - allocatedCents
  return { allocatedCents, remainingCents, overBudget: remainingCents < 0 }
}

// One goal's share of the budget as a percentage with one decimal, e.g. 33.3.
export function sharePercent(partCents, totalCents) {
  if (!(totalCents > 0)) return 0
  return Math.round((partCents * 1000) / totalCents) / 10
}
