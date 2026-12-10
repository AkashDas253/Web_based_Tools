export function resolveLocalZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

export function formatClock(date, timeZone) {
  const zone = !timeZone || timeZone === "Local" ? resolveLocalZone() : timeZone;
  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const offsetFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    timeZoneName: "shortOffset",
  });
  const offsetPart = offsetFormatter.formatToParts(date).find((p) => p.type === "timeZoneName");

  return {
    zone,
    time: timeFormatter.format(date),
    date: dateFormatter.format(date),
    offset: offsetPart ? offsetPart.value : "",
  };
}

export function zoneOptions() {
  if (typeof Intl.supportedValuesOf === "function") {
    try {
      return ["Local", "UTC", ...Intl.supportedValuesOf("timeZone")];
    } catch {
      return ["Local", "UTC"];
    }
  }
  return ["Local", "UTC"];
}
