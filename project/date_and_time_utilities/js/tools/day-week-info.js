const WEEKDAY_NAMES = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

function parseDate(value) {
  if (!value || !String(value).trim()) throw new Error("Enter a date.");
  const d = new Date(String(value).trim());
  if (isNaN(d.getTime())) throw new Error("Could not parse the date.");
  return d;
}

export function dayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 1);
  return Math.floor((date - start) / 86400000) + 1;
}

export function isoWeekInfo(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = (d.getUTCDay() + 6) % 7; // Monday = 0
  d.setUTCDate(d.getUTCDate() - dayNum + 3); // Thursday of this week
  const isoYear = d.getUTCFullYear();
  const firstThursday = new Date(Date.UTC(isoYear, 0, 4));
  const firstDayNum = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNum + 3);
  const week = 1 + Math.round((d - firstThursday) / (7 * 86400000));
  return { isoYear, isoWeek: week };
}

export function weekOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - start) / 86400000);
  return Math.ceil((days + start.getDay() + 1) / 7);
}

export function getDayWeekInfo({ value }) {
  const date = parseDate(value);
  const weekday = WEEKDAY_NAMES[date.getDay()];
  const doy = dayOfYear(date);
  const woy = weekOfYear(date);
  const iso = isoWeekInfo(date);
  const quarter = Math.floor(date.getMonth() / 3) + 1;
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const isLeapYear = (date.getFullYear() % 4 === 0 && date.getFullYear() % 100 !== 0) || date.getFullYear() % 400 === 0;

  return { weekday, dayOfYear: doy, weekOfYear: woy, isoYear: iso.isoYear, isoWeek: iso.isoWeek, quarter, daysInMonth, isLeapYear };
}
