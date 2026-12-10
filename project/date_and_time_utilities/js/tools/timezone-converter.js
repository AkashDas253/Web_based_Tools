export function normalizeWallTime(input) {
  if (!input || !String(input).trim()) {
    throw new Error("Enter a date and time, e.g. 2026-11-29 15:00.");
  }
  let s = String(input).trim().replace(" ", "T");
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) s += ":00";
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(s)) {
    throw new Error("Use the format YYYY-MM-DD HH:MM (24-hour).");
  }
  return s;
}

export function getTimeZoneOffsetMs(date, timeZone) {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = dtf.formatToParts(date);
  const map = {};
  parts.forEach((p) => {
    if (p.type !== "literal") map[p.type] = p.value;
  });
  const asUTC = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour === "24" ? "0" : map.hour),
    Number(map.minute),
    Number(map.second)
  );
  return asUTC - date.getTime();
}

export function zonedWallTimeToUtc(wallTimeStr, timeZone) {
  const zone = !timeZone || timeZone === "Local" ? resolveLocalZone() : timeZone;
  const reference = new Date(`${wallTimeStr}Z`);
  if (isNaN(reference.getTime())) throw new Error("Invalid date/time.");
  const offset = getTimeZoneOffsetMs(reference, zone);
  return new Date(reference.getTime() - offset);
}

export function resolveLocalZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

export function formatOffset(ms) {
  const sign = ms < 0 ? "-" : "+";
  const abs = Math.abs(ms);
  const hours = Math.floor(abs / 3600000);
  const minutes = Math.floor((abs % 3600000) / 60000);
  return `UTC${sign}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function formatInZone(date, timeZone) {
  const zone = !timeZone || timeZone === "Local" ? undefined : timeZone;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).format(date);
}

export function convertBetweenZones({ dateTimeLocal, sourceZone = "Local", targetZone = "UTC" }) {
  const normalized = normalizeWallTime(dateTimeLocal);
  const utcInstant = zonedWallTimeToUtc(normalized, sourceZone);
  const sourceResolved = sourceZone === "Local" ? resolveLocalZone() : sourceZone;
  const targetResolved = targetZone === "Local" ? resolveLocalZone() : targetZone;
  return {
    utcIso: utcInstant.toISOString(),
    sourceFormatted: formatInZone(utcInstant, sourceResolved),
    targetFormatted: formatInZone(utcInstant, targetResolved),
    sourceOffset: formatOffset(getTimeZoneOffsetMs(utcInstant, sourceResolved)),
    targetOffset: formatOffset(getTimeZoneOffsetMs(utcInstant, targetResolved)),
  };
}
