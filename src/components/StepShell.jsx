import { useContext, useEffect, useRef } from 'react'
import ProgressIndicator from './ProgressIndicator.jsx'
import { ReviewShortcut } from './ReviewShortcut.js'
import StepIllustration from './StepIllustration.jsx'

const stepIntros = {
  1: 'Start with money you can access now, including cash and bank balances.',
  2: 'Add the gold and silver values or weights you already track.',
  3: 'Review your stock and fund holdings and how you hold them.',
  4: 'Record your crypto holdings using the choices already provided.',
  5: 'Include property that is currently listed for sale.',
  6: 'Enter rent collected and unspent, along with expenses paid.',
  7: 'Bring together the business assets and liabilities shown below.',
  8: 'Review vested balances and the existing account treatment options.',
  9: 'Record the debts and liabilities included in this estimate.',
  10: 'Carry forward any Zakat that remains unpaid from earlier years.',
  11: 'Choose your nisab, lunar-year status, and optional Zakat date.',
}

// Wraps one step: heading (focused on mount for keyboard/screen-reader
// users), progress, the step's fields, and back/next controls.
export default function StepShell({ step, total, title, onBack, onNext, nextLabel = 'Next', children }) {
  const headingRef = useRef(null)
  const goToReview = useContext(ReviewShortcut)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div className="card calculator-step" data-step={step}>
      <ProgressIndicator step={step} total={total} label={title} />
      <div className="calculator-layout">
        <aside className="calculator-art" aria-label={`${title} illustration`}>
          <StepIllustration step={step} />
          <p className="illustration-caption">Your journey, one thoughtful step at a time.</p>
        </aside>
        <div className="calculator-content">
          <h2 id={`step-heading-${step}`} tabIndex={-1} ref={headingRef}>
            {title}
          </h2>
          <p className="step-intro">{stepIntros[step]}</p>
          <form
            className="calculator-form"
            aria-labelledby={`step-heading-${step}`}
            onSubmit={(e) => {
              e.preventDefault()
              onNext()
            }}
          >
            {children}
            <div className="btn-row step-actions">
              {onBack ? (
                <button type="button" className="btn btn-secondary" onClick={onBack}>
                  Back
                </button>
              ) : (
                <span />
              )}
              <button type="submit" className="btn btn-primary">
                {nextLabel}
              </button>
            </div>
            {goToReview && (
              <div className="btn-row review-action">
                <button type="button" className="btn btn-secondary" onClick={goToReview}>
                  Back to review
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
