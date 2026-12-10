const FIELD_RANGES = {
  minute: [0, 59],
  hour: [0, 23],
  dayOfMonth: [1, 31],
  month: [1, 12],
  dayOfWeek: [0, 6],
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOW_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parseField(fieldStr, min, max, fieldName) {
  const values = new Set();
  const parts = fieldStr.split(",");
  for (const part of parts) {
    const stepMatch = part.match(/^(\*|\d+-\d+|\d+)(?:\/(\d+))?$/);
    if (!stepMatch) throw new Error(`Invalid ${fieldName} field: "${part}".`);
    const [, range, stepStr] = stepMatch;
    const step = stepStr ? Number(stepStr) : 1;
    if (step <= 0) throw new Error(`Invalid step in ${fieldName} field: "${part}".`);

    let rangeStart = min;
    let rangeEnd = max;
    if (range !== "*") {
      if (range.includes("-")) {
        const [a, b] = range.split("-").map(Number);
        rangeStart = a;
        rangeEnd = b;
      } else {
        rangeStart = Number(range);
        rangeEnd = stepStr ? max : Number(range);
      }
    }
    if (rangeStart < min || rangeEnd > max || rangeStart > rangeEnd) {
      throw new Error(`${fieldName} field "${part}" out of range (${min}-${max}).`);
    }
    for (let v = rangeStart; v <= rangeEnd; v += step) values.add(v);
  }
  return values;
}

export function parseCronExpression(expression) {
  if (!expression || !String(expression).trim()) throw new Error("Enter a cron expression.");
  const fields = String(expression).trim().split(/\s+/);
  if (fields.length !== 5) {
    throw new Error("Expected 5 fields: minute hour day-of-month month day-of-week.");
  }
  const [minuteStr, hourStr, domStr, monthStr, dowStr] = fields;

  return {
    minute: parseField(minuteStr, ...FIELD_RANGES.minute, "minute"),
    hour: parseField(hourStr, ...FIELD_RANGES.hour, "hour"),
    dayOfMonth: parseField(domStr, ...FIELD_RANGES.dayOfMonth, "day-of-month"),
    month: parseField(monthStr, ...FIELD_RANGES.month, "month"),
    dayOfWeek: parseField(dowStr, ...FIELD_RANGES.dayOfWeek, "day-of-week"),
    raw: { minuteStr, hourStr, domStr, monthStr, dowStr },
  };
}

function matches(date, parsed) {
  const minute = date.getMinutes();
  const hour = date.getHours();
  const dom = date.getDate();
  const month = date.getMonth() + 1;
  const dow = date.getDay();

  if (!parsed.minute.has(minute)) return false;
  if (!parsed.hour.has(hour)) return false;
  if (!parsed.month.has(month)) return false;

  const domRestricted = parsed.raw.domStr !== "*";
  const dowRestricted = parsed.raw.dowStr !== "*";

  if (domRestricted && dowRestricted) {
    return parsed.dayOfMonth.has(dom) || parsed.dayOfWeek.has(dow);
  }
  if (domRestricted) return parsed.dayOfMonth.has(dom);
  if (dowRestricted) return parsed.dayOfWeek.has(dow);
  return true;
}

const MAX_MINUTES_SCANNED = 2 * 366 * 24 * 60;

export function nextRunTimes(expression, count = 5, from = new Date()) {
  const parsed = parseCronExpression(expression);
  const n = Math.min(Math.max(Math.trunc(Number(count) || 1), 1), 50);
  const results = [];
  const cursor = new Date(from.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  let scanned = 0;
  while (results.length < n && scanned < MAX_MINUTES_SCANNED) {
    if (matches(cursor, parsed)) results.push(new Date(cursor.getTime()));
    cursor.setMinutes(cursor.getMinutes() + 1);
    scanned++;
  }
  if (results.length < n) {
    throw new Error("Could not find enough matching run times within the next 2 years. Check the expression.");
  }
  return results;
}

export function describeCron(expression) {
  const parsed = parseCronExpression(expression);
  const { minuteStr, hourStr, domStr, monthStr, dowStr } = parsed.raw;
  const parts = [];
  parts.push(minuteStr === "*" ? "every minute" : `at minute ${minuteStr}`);
  parts.push(hourStr === "*" ? "every hour" : `of hour ${hourStr}`);
  parts.push(domStr === "*" ? "every day of the month" : `on day-of-month ${domStr}`);
  parts.push(monthStr === "*" ? "every month" : `in month ${monthStr}`);
  parts.push(dowStr === "*" ? "every day of the week" : `on day-of-week ${dowStr}`);
  return parts.join(", ");
}

export { MONTH_NAMES, DOW_NAMES };
