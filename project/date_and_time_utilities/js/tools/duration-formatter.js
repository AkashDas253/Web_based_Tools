const UNITS = [
  { label: "d", seconds: 86400 },
  { label: "h", seconds: 3600 },
  { label: "m", seconds: 60 },
  { label: "s", seconds: 1 },
];

export function secondsToReadable(totalSeconds) {
  const n = Number(totalSeconds);
  if (!Number.isFinite(n)) throw new Error("Enter a numeric duration in seconds.");
  const sign = n < 0 ? "-" : "";
  let remaining = Math.abs(Math.round(n));
  const parts = [];
  for (const unit of UNITS) {
    const value = Math.floor(remaining / unit.seconds);
    if (value > 0 || (unit.label === "s" && parts.length === 0)) {
      parts.push(`${value}${unit.label}`);
    }
    remaining -= value * unit.seconds;
  }
  return sign + parts.join(" ");
}

export function readableToSeconds(text) {
  if (!text || !String(text).trim()) throw new Error("Enter a duration, e.g. 2d 4h 15m.");
  const s = String(text).trim();
  const sign = s.startsWith("-") ? -1 : 1;
  const body = s.replace(/^-/, "");
  const re = /(\d+(?:\.\d+)?)\s*(d|h|m|s)/gi;
  let match;
  let total = 0;
  let found = false;
  while ((match = re.exec(body)) !== null) {
    found = true;
    const value = parseFloat(match[1]);
    const unit = match[2].toLowerCase();
    const unitInfo = UNITS.find((u) => u.label === unit);
    total += value * unitInfo.seconds;
  }
  if (!found) throw new Error('Could not parse duration. Use units like "2d 4h 15m 30s".');
  return sign * total;
}

export function convertDuration({ mode = "secondsToReadable", value }) {
  if (mode === "readableToSeconds") {
    return String(readableToSeconds(value));
  }
  return secondsToReadable(value);
}
