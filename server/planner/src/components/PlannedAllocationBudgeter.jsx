import { useEffect, useMemo, useState } from "react";
import { formatCents } from "../lib/progress.js";

const DEFAULT_BUDGET_DOLLARS = "200.00";

function parseDollarsToCents(rawValue) {
  const cleaned = String(rawValue ?? "")
    .replace(/[^0-9.]/g, "")
    .trim();
  if (!cleaned) return 0;

  const [wholePart = "0", fracPart = ""] = cleaned.split(".");
  const dollars = Number.parseInt(wholePart || "0", 10);
  const centsPart = Number.parseInt(
    fracPart.padEnd(2, "0").slice(0, 2) || "0",
    10
  );

  if (!Number.isFinite(dollars) || !Number.isFinite(centsPart)) return 0;
  return Math.max(0, dollars * 100 + centsPart);
}

function centsToInputDollars(cents) {
  const safe = Math.max(0, Math.round(Number(cents) || 0));
  return (safe / 100).toFixed(2);
}

function getGoalTargetCents(goal) {
  if (!goal || typeof goal !== "object") return 0;
  if (Number.isFinite(Number(goal.targetCents))) {
    return Math.max(0, Math.round(Number(goal.targetCents)));
  }
  if (Number.isFinite(Number(goal.amountCents))) {
    return Math.max(0, Math.round(Number(goal.amountCents)));
  }
  if (Number.isFinite(Number(goal.targetAmount))) {
    return Math.max(0, Math.round(Number(goal.targetAmount) * 100));
  }
  if (Number.isFinite(Number(goal.amount))) {
    return Math.max(0, Math.round(Number(goal.amount) * 100));
  }
  return 0;
}

export default function PlannedAllocationBudgeter({
  goals = [],
  progressByGoalId = {},
}) {
  const [cadence, setCadence] = useState("monthly");
  const [budgetInput, setBudgetInput] = useState(DEFAULT_BUDGET_DOLLARS);
  const [draftInputsByGoalId, setDraftInputsByGoalId] = useState({});

  const periodGoals = useMemo(() => {
    const list = Array.isArray(goals) ? goals : [];
    return list.filter((goal) => {
      const p = String(goal?.period || "monthly").toLowerCase();
      return p === cadence;
    });
  }, [goals, cadence]);

  useEffect(() => {
    setDraftInputsByGoalId((prev) => {
      const next = {};
      for (const goal of periodGoals) {
        if (goal?.id === undefined || goal?.id === null) continue;
        next[goal.id] = prev[goal.id] ?? "0.00";
      }
      return next;
    });
  }, [periodGoals]);

  const totalBudgetCents = useMemo(
    () => parseDollarsToCents(budgetInput),
    [budgetInput]
  );

  const allocatedByGoalId = useMemo(() => {
    const map = {};
    for (const goal of periodGoals) {
      if (goal?.id === undefined || goal?.id === null) continue;
      map[goal.id] = parseDollarsToCents(draftInputsByGoalId[goal.id]);
    }
    return map;
  }, [periodGoals, draftInputsByGoalId]);

  const totalAllocatedCents = useMemo(() => {
    return Object.values(allocatedByGoalId).reduce(
      (sum, cents) => sum + cents,
      0
    );
  }, [allocatedByGoalId]);

  const remainingCents = totalBudgetCents - totalAllocatedCents;
  const isOverBudget = remainingCents < 0;

  function handleGoalInputChange(goalId, value) {
    setDraftInputsByGoalId((prev) => ({
      ...prev,
      [goalId]: value,
    }));
  }

  function handleFillFromTargets() {
    const next = {};
    for (const goal of periodGoals) {
      if (goal?.id === undefined || goal?.id === null) continue;
      next[goal.id] = centsToInputDollars(getGoalTargetCents(goal));
    }
    setDraftInputsByGoalId(next);
  }

  function handleSplitEqually() {
    if (periodGoals.length === 0) return;
    const count = periodGoals.length;
    const baseShare = Math.floor(totalBudgetCents / count);
    const remainder = totalBudgetCents - baseShare * count;

    const next = {};
    periodGoals.forEach((goal, index) => {
      if (goal?.id === undefined || goal?.id === null) return;
      const share = baseShare + (index < remainder ? 1 : 0);
      next[goal.id] = centsToInputDollars(share);
    });
    setDraftInputsByGoalId(next);
  }

  function handleResetSplit() {
    const next = {};
    for (const goal of periodGoals) {
      if (goal?.id === undefined || goal?.id === null) continue;
      next[goal.id] = "0.00";
    }
    setDraftInputsByGoalId(next);
  }

  return (
    <section
      className="planned-budgeter card"
      aria-label="Planned Allocation Budgeter"
    >
      <div className="planned-budgeter__header">
        <div>
          <h3>Planned Allocation Budgeter (&ldquo;What-If&rdquo; Split)</h3>
          <p className="muted">
            Preview how you might divide a planned {cadence} Sadaqah budget
            across goals. Draft allocations stay local and never alter logged
            gifts.
          </p>
        </div>

        <div
          className="segmented-control"
          role="group"
          aria-label="Budget cadence"
        >
          <button
            type="button"
            className={cadence === "monthly" ? "is-active" : ""}
            aria-pressed={cadence === "monthly"}
            onClick={() => setCadence("monthly")}
          >
            Monthly
          </button>
          <button
            type="button"
            className={cadence === "yearly" ? "is-active" : ""}
            aria-pressed={cadence === "yearly"}
            onClick={() => setCadence("yearly")}
          >
            Yearly
          </button>
        </div>
      </div>

      <div className="planned-budgeter__controls">
        <label className="budget-input-group" htmlFor="planned-budget-input">
          <span>
            Planned {cadence === "monthly" ? "Monthly" : "Yearly"} Budget (USD)
          </span>
          <input
            id="planned-budget-input"
            type="text"
            inputMode="decimal"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            placeholder="200.00"
          />
        </label>

        <div className="planned-budgeter__presets">
          <button
            type="button"
            onClick={handleFillFromTargets}
            disabled={periodGoals.length === 0}
          >
            Fill from Goal Targets
          </button>
          <button
            type="button"
            onClick={handleSplitEqually}
            disabled={periodGoals.length === 0}
          >
            Split Equally
          </button>
          <button
            type="button"
            onClick={handleResetSplit}
            disabled={periodGoals.length === 0}
          >
            Reset Split
          </button>
        </div>
      </div>

      <div className="planned-budgeter__summary" aria-live="polite">
        <div className="summary-tile">
          <span className="summary-label">Total Budget</span>
          <strong className="summary-value">
            {formatCents(totalBudgetCents)}
          </strong>
        </div>

        <div className="summary-tile">
          <span className="summary-label">Allocated</span>
          <strong className="summary-value">
            {formatCents(totalAllocatedCents)}
          </strong>
        </div>

        <div
          className={`summary-tile ${isOverBudget ? "is-over-budget" : ""}`}
        >
          <span className="summary-label">
            {isOverBudget ? "Over Budget By" : "Unallocated Remaining"}
          </span>
          <strong className="summary-value">
            {isOverBudget
              ? `-${formatCents(Math.abs(remainingCents))}`
              : formatCents(remainingCents)}
          </strong>
        </div>
      </div>

      {isOverBudget && (
        <p className="budget-warning" role="alert">
          Draft allocations exceed your {cadence} budget by{" "}
          {formatCents(Math.abs(remainingCents))}. Adjust amounts or raise your
          planned budget.
        </p>
      )}

      {periodGoals.length === 0 ? (
        <div className="empty-state">
          <p>
            No <strong>{cadence}</strong> goals found yet. Add a{" "}
            {cadence} goal to test what-if allocations here.
          </p>
        </div>
      ) : (
        <div className="planned-budgeter__rows">
          {periodGoals.map((goal) => {
            const goalId = goal.id;
            const targetCents = getGoalTargetCents(goal);
            const allocatedCents = allocatedByGoalId[goalId] ?? 0;
            const sharePct =
              totalBudgetCents > 0
                ? Math.round((allocatedCents / totalBudgetCents) * 1000) / 10
                : 0;
            const progress = progressByGoalId?.[goalId];
            const contributedCents = progress?.contributedCents ?? 0;

            return (
              <div className="allocation-row" key={goalId}>
                <div className="allocation-row__meta">
                  <div className="allocation-row__title">{goal.name}</div>
                  <div className="allocation-row__subtext">
                    Target: {formatCents(targetCents)} ·{" "}
                    {cadence === "monthly" ? "This month" : "This year"}{" "}
                    logged: {formatCents(contributedCents)} · Share:{" "}
                    {sharePct}%
                  </div>
                </div>

                <div className="allocation-row__input">
                  <label htmlFor={`draft-alloc-${goalId}`}>
                    <span className="sr-only">
                      Draft {cadence} allocation for {goal.name}
                    </span>
                    <input
                      id={`draft-alloc-${goalId}`}
                      type="text"
                      inputMode="decimal"
                      value={draftInputsByGoalId[goalId] ?? "0.00"}
                      onChange={(e) =>
                        handleGoalInputChange(goalId, e.target.value)
                      }
                      aria-label={`Draft allocation for ${goal.name}`}
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
