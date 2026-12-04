import { useMemo } from "react";
import PlannedAllocationBudgeter from "../components/PlannedAllocationBudgeter.jsx";
import { allGoalsProgress, todayIn } from "../lib/progress.js";

export default function PlannerPage({
  goals = [],
  gifts = [],
  timeZone = "America/New_York",
}) {
  const currentDate = useMemo(() => todayIn(timeZone), [timeZone]);

  const progressByGoalId = useMemo(
    () => allGoalsProgress(goals, gifts, currentDate),
    [goals, gifts, currentDate]
  );

  return (
    <section className="page planner-page" aria-label="Sadaqah Planner">
      <h2>Sadaqah Planner</h2>
      <p>
        Plan monthly or yearly giving and test what-if splits across your goals.
      </p>

      <PlannedAllocationBudgeter
        goals={goals}
        progressByGoalId={progressByGoalId}
      />
    </section>
  );
}
