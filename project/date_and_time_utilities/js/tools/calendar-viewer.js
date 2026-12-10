const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function buildCalendar({ year, month, highlight }) {
  const y = Number(year);
  const m = Number(month) - 1;
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 0 || m > 11) {
    throw new Error("Enter a valid year and month (1-12).");
  }

  const firstOfMonth = new Date(y, m, 1);
  const startOffset = firstOfMonth.getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date();
  let highlightDate = null;
  if (highlight && String(highlight).trim()) {
    const d = new Date(String(highlight).trim());
    if (isNaN(d.getTime())) throw new Error("Could not parse the highlight date.");
    highlightDate = d;
  }

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d);
    cells.push({
      day: d,
      isToday: sameDay(date, today),
      isHighlighted: highlightDate ? sameDay(date, highlightDate) : false,
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return { year: y, month: m, monthName: MONTH_NAMES[m], weeks };
}

export { MONTH_NAMES };
