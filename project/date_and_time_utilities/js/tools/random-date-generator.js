function parseDate(value, label) {
  if (!value || !String(value).trim()) throw new Error(`Enter ${label}.`);
  const d = new Date(String(value).trim());
  if (isNaN(d.getTime())) throw new Error(`Could not parse ${label}.`);
  return d;
}

export function randomDateBetween(start, end, rng = Math.random) {
  if (start > end) [start, end] = [end, start];
  const t = start.getTime() + rng() * (end.getTime() - start.getTime());
  return new Date(Math.round(t));
}

export function generateRandomDate({ rangeStart, rangeEnd, count = 1 }) {
  const start = parseDate(rangeStart, "the range start date");
  const end = parseDate(rangeEnd, "the range end date");
  if (start >= end) throw new Error("Range start must be before range end.");
  const n = Math.min(Math.max(Math.trunc(Number(count) || 1), 1), 100);
  const results = [];
  for (let i = 0; i < n; i++) {
    results.push(randomDateBetween(start, end));
  }
  return results;
}
