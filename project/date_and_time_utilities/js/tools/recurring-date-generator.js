function parseDate(value, label) {
  if (!value || !String(value).trim()) throw new Error(`Enter ${label}.`);
  const d = new Date(String(value).trim());
  if (isNaN(d.getTime())) throw new Error(`Could not parse ${label}.`);
  return d;
}

const MAX_OCCURRENCES = 500;

export const RULE_FIELDS = ["start", "frequency", "interval", "endMode", "count", "until"];

export function generateRecurrences({ start, frequency = "weekly", interval = 1, endMode = "count", count = 10, until }) {
  const startDate = parseDate(start, "the start date");
  const step = Math.max(Math.trunc(Number(interval) || 1), 1);
  const maxCount = endMode === "count" ? Math.min(Math.max(Math.trunc(Number(count) || 1), 1), MAX_OCCURRENCES) : MAX_OCCURRENCES;
  const untilDate = endMode === "until" ? parseDate(until, "the end date") : null;

  if (endMode === "until" && untilDate < startDate) {
    throw new Error("End date must be on or after the start date.");
  }

  const results = [];
  let cursor = new Date(startDate.getTime());
  let i = 0;
  while (i < maxCount) {
    if (untilDate && cursor > untilDate) break;
    results.push(new Date(cursor.getTime()));
    i++;
    cursor = advance(cursor, frequency, step);
  }
  return results;
}

function advance(date, frequency, step) {
  const next = new Date(date.getTime());
  if (frequency === "daily") {
    next.setDate(next.getDate() + step);
  } else if (frequency === "weekly") {
    next.setDate(next.getDate() + 7 * step);
  } else if (frequency === "monthly") {
    next.setMonth(next.getMonth() + step);
  } else if (frequency === "yearly") {
    next.setFullYear(next.getFullYear() + step);
  } else {
    throw new Error(`Unknown frequency "${frequency}".`);
  }
  return next;
}
