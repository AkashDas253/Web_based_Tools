function parseDate(value) {
  if (!value || !String(value).trim()) throw new Error("Enter a target date/time.");
  const d = new Date(String(value).trim().replace(" ", "T"));
  if (isNaN(d.getTime())) throw new Error("Could not parse the target date/time.");
  return d;
}

export function computeCountdown({ target }, now = new Date()) {
  const targetDate = parseDate(target);
  const diffMs = targetDate.getTime() - now.getTime();
  const isFuture = diffMs >= 0;
  const abs = Math.abs(diffMs);

  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs % 86400000) / 3600000);
  const minutes = Math.floor((abs % 3600000) / 60000);
  const seconds = Math.floor((abs % 60000) / 1000);

  return { isFuture, days, hours, minutes, seconds, targetDate };
}
