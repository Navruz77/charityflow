const CENTS_PER_DOLLAR = 100;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function toSafeCents(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num);
}

function parseIsoDateParts(isoDate) {
  if (typeof isoDate !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function isoDateToUtcMs(isoDate) {
  const parts = parseIsoDateParts(isoDate);
  if (!parts) return null;
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

function utcMsToIsoDate(utcMs) {
  const date = new Date(utcMs);
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysToIsoDate(isoDate, deltaDays) {
  const baseMs = isoDateToUtcMs(isoDate);
  if (baseMs === null) return null;
  return utcMsToIsoDate(baseMs + deltaDays * MS_PER_DAY);
}

function getMonthKey(isoDate) {
  const parts = parseIsoDateParts(isoDate);
  if (!parts) return null;
  return `${String(parts.year).padStart(4, "0")}-${String(parts.month).padStart(2, "0")}`;
}

function getYearKey(isoDate) {
  const parts = parseIsoDateParts(isoDate);
  if (!parts) return null;
  return String(parts.year).padStart(4, "0");
}

function normalizePeriod(period) {
  return String(period || "").toLowerCase() === "yearly" ? "yearly" : "monthly";
}

function isGiftInPeriod(giftDate, anchorDate, period) {
  if (!parseIsoDateParts(giftDate) || !parseIsoDateParts(anchorDate)) {
    return false;
  }
  if (normalizePeriod(period) === "yearly") {
    return getYearKey(giftDate) === getYearKey(anchorDate);
  }
  return getMonthKey(giftDate) === getMonthKey(anchorDate);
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
    return Math.max(0, Math.round(Number(goal.targetAmount) * CENTS_PER_DOLLAR));
  }
  if (Number.isFinite(Number(goal.amount))) {
    return Math.max(0, Math.round(Number(goal.amount) * CENTS_PER_DOLLAR));
  }
  return 0;
}

function getGiftAmountCents(gift) {
  if (!gift || typeof gift !== "object") return 0;
  if (Number.isFinite(Number(gift.amountCents))) {
    return Math.max(0, Math.round(Number(gift.amountCents)));
  }
  if (Number.isFinite(Number(gift.amount))) {
    return Math.max(0, Math.round(Number(gift.amount) * CENTS_PER_DOLLAR));
  }
  return 0;
}

function getGiftDateValue(gift) {
  if (!gift || typeof gift !== "object") return null;
  const raw = gift.givenOn ?? gift.date ?? gift.createdAt ?? null;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (parseIsoDateParts(trimmed)) return trimmed;
  const prefixMatch = /^(\d{4}-\d{2}-\d{2})/.exec(trimmed);
  return prefixMatch && parseIsoDateParts(prefixMatch[1]) ? prefixMatch[1] : null;
}

export function todayIn(timeZone = "America/New_York", now = new Date()) {
  const safeZone = typeof timeZone === "string" && timeZone.trim() ? timeZone.trim() : "UTC";
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: safeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const parts = formatter.formatToParts(now);
    const year = parts.find((p) => p.type === "year")?.value;
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;
    const candidate = `${year}-${month}-${day}`;
    if (parseIsoDateParts(candidate)) return candidate;
  } catch {
    // Fall back to UTC if an invalid timeZone string is passed
  }
  return now.toISOString().slice(0, 10);
}

export function sumForPeriod(gifts = [], anchorDate, period = "monthly") {
  const list = Array.isArray(gifts) ? gifts : [];
  let totalCents = 0;
  let count = 0;

  for (const gift of list) {
    const dateStr = getGiftDateValue(gift);
    if (!dateStr || !isGiftInPeriod(dateStr, anchorDate, period)) continue;
    totalCents += getGiftAmountCents(gift);
    count += 1;
  }

  return {
    period: normalizePeriod(period),
    anchorDate,
    totalCents,
    count,
  };
}

export function goalProgress(goal, gifts = [], anchorDate) {
  const period = normalizePeriod(goal?.period);
  const targetCents = getGoalTargetCents(goal);
  const goalId = goal?.id ?? null;
  const list = Array.isArray(gifts) ? gifts : [];

  let contributedCents = 0;
  let giftCount = 0;

  for (const gift of list) {
    if (goalId !== null && gift?.goalId !== goalId) continue;
    const dateStr = getGiftDateValue(gift);
    if (!dateStr || !isGiftInPeriod(dateStr, anchorDate, period)) continue;
    contributedCents += getGiftAmountCents(gift);
    giftCount += 1;
  }

  const remainingCents = Math.max(0, targetCents - contributedCents);
  const rawPercent = targetCents > 0 ? (contributedCents / targetCents) * 100 : 0;
  const clampedPercent = Math.max(0, Math.min(100, Math.round(rawPercent * 10) / 10));

  return {
    goalId,
    period,
    targetCents,
    contributedCents,
    remainingCents,
    giftCount,
    percent: clampedPercent,
    rawPercent: Math.round(rawPercent * 10) / 10,
    completed: targetCents > 0 ? contributedCents >= targetCents : contributedCents > 0,
  };
}

export function allGoalsProgress(goals = [], gifts = [], anchorDate) {
  const list = Array.isArray(goals) ? goals : [];
  const map = {};

  for (const goal of list) {
    if (!goal || goal.id === undefined || goal.id === null) continue;
    map[goal.id] = goalProgress(goal, gifts, anchorDate);
  }

  return map;
}

export function computeStreak(gifts = [], anchorDate) {
  const validAnchor = parseIsoDateParts(anchorDate) ? anchorDate : todayIn("UTC");
  const activeDates = new Set();

  for (const gift of Array.isArray(gifts) ? gifts : []) {
    const dateStr = getGiftDateValue(gift);
    if (dateStr && getGiftAmountCents(gift) > 0) {
      activeDates.add(dateStr);
    }
  }

  if (activeDates.size === 0) {
    return { currentStreakDays: 0, longestStreakDays: 0, lastGiftDate: null };
  }

  const sortedDates = Array.from(activeDates).sort();
  const lastGiftDate = sortedDates[sortedDates.length - 1];

  let longestStreakDays = 1;
  let running = 1;
  for (let i = 1; i < sortedDates.length; i += 1) {
    if (addDaysToIsoDate(sortedDates[i - 1], 1) === sortedDates[i]) {
      running += 1;
      if (running > longestStreakDays) longestStreakDays = running;
    } else {
      running = 1;
    }
  }

  let cursor = activeDates.has(validAnchor)
    ? validAnchor
    : activeDates.has(addDaysToIsoDate(validAnchor, -1))
      ? addDaysToIsoDate(validAnchor, -1)
      : null;

  let currentStreakDays = 0;
  while (cursor && activeDates.has(cursor)) {
    currentStreakDays += 1;
    cursor = addDaysToIsoDate(cursor, -1);
  }

  return {
    currentStreakDays,
    longestStreakDays,
    lastGiftDate,
  };
}

export function last12MonthsSeries(gifts = [], anchorDate) {
  const parts = parseIsoDateParts(anchorDate) || parseIsoDateParts(todayIn("UTC"));
  let year = parts.year;
  let month = parts.month;

  const months = [];
  for (let i = 0; i < 12; i += 1) {
    const key = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
    months.unshift({
      monthKey: key,
      year,
      month,
      totalCents: 0,
      count: 0,
    });

    month -= 1;
    if (month < 1) {
      month = 12;
      year -= 1;
    }
  }

  const byKey = new Map(months.map((item) => [item.monthKey, item]));

  for (const gift of Array.isArray(gifts) ? gifts : []) {
    const dateStr = getGiftDateValue(gift);
    if (!dateStr) continue;
    const key = getMonthKey(dateStr);
    const bucket = byKey.get(key);
    if (!bucket) continue;
    bucket.totalCents += getGiftAmountCents(gift);
    bucket.count += 1;
  }

  return months;
}

export function formatCents(cents) {
  const safe = toSafeCents(cents);
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const dollars = Math.floor(abs / CENTS_PER_DOLLAR).toLocaleString("en-US");
  const rem = String(abs % CENTS_PER_DOLLAR).padStart(2, "0");
  return `${sign}$${dollars}.${rem}`;
}
