import { useState } from 'react'
import { centsToDisplay, dollarsTextToCents } from '../lib/money.js'
import { cleanMoneyText, MAX_PLANNER_CENTS } from '../lib/inputRules.js'
import { allocationSummary, sharePercent, splitEqually } from '../planner/allocation.js'

// "What-if" split (idea and first version by Farihae2, PR #10): try out how
// a planned monthly or yearly Sadaqah budget could be divided across goals.
// Only a preview kept on this screen: nothing is saved and logged gifts are
// never changed. `progressByGoalId` maps a goal id to goalProgress().

const DEFAULT_BUDGET = '200.00'

// A typed dollar amount -> cents (blank or unusable = 0), capped like the
// rest of the planner.
const toCents = (text) => Math.min(dollarsTextToCents(text) ?? 0, MAX_PLANNER_CENTS)

// Integer cents -> "12.50" for an input box (no floating point).
const centsToInput = (c) => `${Math.floor(c / 100)}.${String(c % 100).padStart(2, '0')}`

export default function PlannedAllocationBudgeter({ goals, progressByGoalId }) {
  const [cadence, setCadence] = useState('monthly')
  const [budgetText, setBudgetText] = useState(DEFAULT_BUDGET)
  // Draft amount per goal id, as typed. A goal with no entry counts as $0.
  const [drafts, setDrafts] = useState({})

  const periodGoals = goals.filter((g) => g.period === cadence)
  const unit = cadence === 'yearly' ? 'year' : 'month'
  const budgetCents = toCents(budgetText)
  const allocations = Object.fromEntries(periodGoals.map((g) => [g.id, toCents(drafts[g.id])]))
  const { allocatedCents, remainingCents, overBudget } = allocationSummary(budgetCents, allocations)

  const setAll = (centsById) =>
    setDrafts((d) => ({ ...d, ...Object.fromEntries(Object.entries(centsById).map(([id, c]) => [id, centsToInput(c)])) }))
  const fillFromTargets = () => setAll(Object.fromEntries(periodGoals.map((g) => [g.id, g.amountCents])))
  const splitEvenly = () => setAll(splitEqually(budgetCents, periodGoals.map((g) => g.id)))
  const reset = () => setAll(Object.fromEntries(periodGoals.map((g) => [g.id, 0])))
  const noGoals = periodGoals.length === 0

  return (
    <section className="card form-stack" aria-labelledby="budgeter-title">
      <h2 id="budgeter-title">Try a budget split</h2>
      <p className="muted">
        Preview how you might divide a planned {cadence} Sadaqah budget across your goals. This is only a
        preview: nothing is saved and your logged gifts are not changed.
      </p>

      <div className="segmented" role="group" aria-label="Budget period">
        {['monthly', 'yearly'].map((c) => (
          <button
            key={c}
            type="button"
            className="btn btn-secondary"
            aria-pressed={cadence === c}
            onClick={() => setCadence(c)}
          >
            {c === 'monthly' ? 'Monthly' : 'Yearly'}
          </button>
        ))}
      </div>

      <div className="field">
        <label htmlFor="budget-total">Planned {cadence} budget (US dollars)</label>
        <input
          id="budget-total"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={budgetText}
          onChange={(e) => setBudgetText(cleanMoneyText(e.target.value))}
        />
      </div>

      <div className="btn-row budgeter-actions">
        <button type="button" className="btn btn-secondary" onClick={fillFromTargets} disabled={noGoals}>
          Fill from goal targets
        </button>
        <button type="button" className="btn btn-secondary" onClick={splitEvenly} disabled={noGoals}>
          Split equally
        </button>
        <button type="button" className="btn btn-secondary" onClick={reset} disabled={noGoals}>
          Reset split
        </button>
      </div>

      <div aria-live="polite">
        <div className="reason-line">
          <span>Total budget</span>
          <span>{centsToDisplay(budgetCents)}</span>
        </div>
        <div className="reason-line">
          <span>Allocated</span>
          <span>{centsToDisplay(allocatedCents)}</span>
        </div>
        <div className="reason-line">
          <strong>{overBudget ? 'Over budget by' : 'Not yet allocated'}</strong>
          <strong>{centsToDisplay(Math.abs(remainingCents))}</strong>
        </div>
      </div>

      {overBudget && (
        <p className="notice notice-error" role="alert">
          Your split is {centsToDisplay(-remainingCents)} over your {cadence} budget. Lower some amounts or raise
          the budget.
        </p>
      )}

      {noGoals ? (
        <p className="muted">No {cadence} goals yet. Add a {cadence} goal above to try a split here.</p>
      ) : (
        periodGoals.map((g) => {
          const given = progressByGoalId[g.id]?.givenCents ?? 0
          const inputId = `budget-goal-${g.id}`
          return (
            <div className="field" key={g.id}>
              <label htmlFor={inputId}>{g.name}</label>
              <p className="helper" id={`${inputId}-helper`}>
                Goal {centsToDisplay(g.amountCents)} · given this {unit} {centsToDisplay(given)} · share{' '}
                {sharePercent(allocations[g.id], budgetCents)}%
              </p>
              <input
                id={inputId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.00"
                aria-describedby={`${inputId}-helper`}
                value={drafts[g.id] ?? ''}
                onChange={(e) => setDrafts((d) => ({ ...d, [g.id]: cleanMoneyText(e.target.value) }))}
              />
            </div>
          )
        })
      )}
    </section>
  )
}
