const COMMON_ZONES = ["UTC", "Local"];

export function parseTimestampInput(value, unit) {
  if (value === null || value === undefined || String(value).trim() === "") {
    throw new Error("Enter a value to convert.");
  }
  const trimmed = String(value).trim();

  if (unit === "iso") {
    const date = new Date(trimmed);
    if (isNaN(date.getTime())) {
      throw new Error("Could not parse the value as an ISO date/time.");
    }
    return date;
  }

  const isNumeric = /^-?\d+(\.\d+)?$/.test(trimmed);

  if (unit === "seconds") {
    if (!isNumeric) throw new Error("Enter a numeric Unix timestamp in seconds.");
    return new Date(parseFloat(trimmed) * 1000);
  }
  if (unit === "milliseconds") {
    if (!isNumeric) throw new Error("Enter a numeric Unix timestamp in milliseconds.");
    return new Date(parseFloat(trimmed));
  }

  // auto
  if (isNumeric) {
    const num = parseFloat(trimmed);
    // Treat 11 digits or fewer (abs) as seconds, otherwise milliseconds.
    const digits = Math.abs(Math.trunc(num)).toString().length;
    const date = digits <= 11 ? new Date(num * 1000) : new Date(num);
    if (isNaN(date.getTime())) throw new Error("Could not interpret the numeric value as a timestamp.");
    return date;
  }

  const date = new Date(trimmed);
  if (isNaN(date.getTime())) {
    throw new Error("Could not parse the value as a date/time or Unix timestamp.");
  }
  return date;
}

export function formatInZone(date, timezone) {
  const zone = !timezone || timezone === "Local" ? undefined : timezone;
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "short",
  });
  return formatter.format(date);
}

export function convertTimestamp({ value, unit = "auto", timezone = "Local" }) {
  const date = parseTimestampInput(value, unit);
  const unixSeconds = Math.floor(date.getTime() / 1000);
  const unixMs = date.getTime();
  const iso = date.toISOString();
  const humanReadable = formatInZone(date, timezone);
  return { date, unixSeconds, unixMs, iso, humanReadable };
}

export function zoneOptions() {
  if (typeof Intl.supportedValuesOf === "function") {
    try {
      return [...COMMON_ZONES, ...Intl.supportedValuesOf("timeZone")];
    } catch {
      return COMMON_ZONES;
    }
  }
  return COMMON_ZONES;
}
