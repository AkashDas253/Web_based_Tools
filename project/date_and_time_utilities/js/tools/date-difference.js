function parseDate(value, label) {
  if (!value || !String(value).trim()) throw new Error(`Enter ${label}.`);
  const d = new Date(String(value).trim().replace(" ", "T"));
  if (isNaN(d.getTime())) throw new Error(`Could not parse ${label}.`);
  return d;
}

export function calendarBreakdown(start, end) {
  let [a, b] = start <= end ? [start, end] : [end, start];
  let years = b.getFullYear() - a.getFullYear();
  let months = b.getMonth() - a.getMonth();
  let days = b.getDate() - a.getDate();
  let hours = b.getHours() - a.getHours();
  let minutes = b.getMinutes() - a.getMinutes();
  let seconds = b.getSeconds() - a.getSeconds();

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) {
    hours += 24;
    days -= 1;
  }
  if (days < 0) {
    const prevMonth = new Date(b.getFullYear(), b.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }
  return { years, months, days, hours, minutes, seconds };
}

export function dateDifference({ start, end }) {
  const startDate = parseDate(start, "the start date/time");
  const endDate = parseDate(end, "the end date/time");
  const diffMs = Math.abs(endDate.getTime() - startDate.getTime());

  const totalSeconds = Math.floor(diffMs / 1000);
  const totalMinutes = Math.floor(diffMs / 60000);
  const totalHours = Math.floor(diffMs / 3600000);
  const totalDays = Math.floor(diffMs / 86400000);
  const totalWeeks = (diffMs / (86400000 * 7));

  const breakdown = calendarBreakdown(startDate, endDate);

  return {
    diffMs,
    totalSeconds,
    totalMinutes,
    totalHours,
    totalDays,
    totalWeeks: Math.floor(totalWeeks * 100) / 100,
    breakdown,
  };
}
