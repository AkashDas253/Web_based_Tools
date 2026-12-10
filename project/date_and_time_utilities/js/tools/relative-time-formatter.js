const DIVISIONS = [
  { amount: 60, unit: "seconds" },
  { amount: 60, unit: "minutes" },
  { amount: 24, unit: "hours" },
  { amount: 7, unit: "days" },
  { amount: 4.34524, unit: "weeks" },
  { amount: 12, unit: "months" },
  { amount: Number.POSITIVE_INFINITY, unit: "years" },
];

function parseDate(value) {
  if (!value || !String(value).trim()) throw new Error("Enter a date/time.");
  const d = new Date(String(value).trim().replace(" ", "T"));
  if (isNaN(d.getTime())) throw new Error("Could not parse the date/time.");
  return d;
}

export function relativeTimeFrom({ value, reference, locale = "en" }) {
  const target = parseDate(value);
  const ref = reference && String(reference).trim() ? parseDate(reference) : new Date();
  let duration = (target.getTime() - ref.getTime()) / 1000;

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  for (const division of DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return rtf.format(Math.round(duration), division.unit);
    }
    duration /= division.amount;
  }
  return rtf.format(Math.round(duration), "years");
}
