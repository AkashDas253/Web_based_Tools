function parseDate(value, label) {
  if (!value || !String(value).trim()) throw new Error(`Enter ${label}.`);
  const d = new Date(String(value).trim());
  if (isNaN(d.getTime())) throw new Error(`Could not parse ${label}.`);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function parseHolidays(text) {
  if (!text || !String(text).trim()) return new Set();
  const parts = String(text)
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const set = new Set();
  parts.forEach((p) => {
    const d = new Date(p);
    if (isNaN(d.getTime())) throw new Error(`Could not parse holiday date "${p}".`);
    d.setHours(0, 0, 0, 0);
    set.add(d.toISOString().slice(0, 10));
  });
  return set;
}

const DEFAULT_WEEKEND = new Set([0, 6]);

export function parseWeekendDays(text) {
  if (text === undefined || text === null || !String(text).trim()) {
    return new Set(DEFAULT_WEEKEND);
  }
  const parts = String(text)
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s !== "");
  const set = new Set();
  parts.forEach((p) => {
    const n = Number(p);
    if (!Number.isInteger(n) || n < 0 || n > 6) {
      throw new Error(`Invalid weekend day "${p}" — use numbers 0 (Sunday) to 6 (Saturday).`);
    }
    set.add(n);
  });
  return set;
}

function isBusinessDay(date, holidays, weekendDays) {
  const day = date.getDay();
  if (weekendDays.has(day)) return false;
  const key = date.toISOString().slice(0, 10);
  if (holidays.has(key)) return false;
  return true;
}

export function countBusinessDays({ start, end, holidays = "", weekendDays = "" }) {
  const startDate = parseDate(start, "the start date");
  const endDate = parseDate(end, "the end date");
  const holidaySet = parseHolidays(holidays);
  const weekendSet = parseWeekendDays(weekendDays);
  const [from, to] = startDate <= endDate ? [startDate, endDate] : [endDate, startDate];

  let count = 0;
  const cursor = new Date(from.getTime());
  while (cursor <= to) {
    if (isBusinessDay(cursor, holidaySet, weekendSet)) count++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

export function addBusinessDays({ start, days, holidays = "", weekendDays = "" }) {
  const startDate = parseDate(start, "the start date");
  const holidaySet = parseHolidays(holidays);
  const weekendSet = parseWeekendDays(weekendDays);
  const n = Number(days);
  if (!Number.isFinite(n)) throw new Error("Enter a number of business days.");
  const direction = n >= 0 ? 1 : -1;
  let remaining = Math.abs(Math.trunc(n));
  const cursor = new Date(startDate.getTime());
  while (remaining > 0) {
    cursor.setDate(cursor.getDate() + direction);
    if (isBusinessDay(cursor, holidaySet, weekendSet)) remaining--;
  }
  return cursor;
}
