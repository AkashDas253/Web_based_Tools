function parseDate(value) {
  if (!value || !String(value).trim()) throw new Error("Enter a start date/time.");
  const d = new Date(String(value).trim().replace(" ", "T"));
  if (isNaN(d.getTime())) throw new Error("Could not parse the start date/time.");
  return d;
}

export function addSubtractTime({ start, operation = "add", years = 0, months = 0, days = 0, hours = 0, minutes = 0 }) {
  const date = parseDate(start);
  const sign = operation === "subtract" ? -1 : 1;
  const y = Number(years) || 0;
  const mo = Number(months) || 0;
  const d = Number(days) || 0;
  const h = Number(hours) || 0;
  const mi = Number(minutes) || 0;

  const result = new Date(date.getTime());
  result.setFullYear(result.getFullYear() + sign * y);
  result.setMonth(result.getMonth() + sign * mo);
  result.setDate(result.getDate() + sign * d);
  result.setHours(result.getHours() + sign * h);
  result.setMinutes(result.getMinutes() + sign * mi);

  return {
    date: result,
    iso: result.toISOString(),
    readable: result.toLocaleString("en-US", {
      weekday: "long", year: "numeric", month: "long", day: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }),
  };
}
