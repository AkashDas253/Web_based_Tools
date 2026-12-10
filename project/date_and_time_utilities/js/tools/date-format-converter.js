export function parseFlexibleDate(value, sourceFormat = "auto") {
  if (!value || !String(value).trim()) {
    throw new Error("Enter a date to convert.");
  }
  const s = String(value).trim();

  if (sourceFormat === "us") {
    const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
    if (!m) throw new Error("Expected US format MM/DD/YYYY.");
    return buildDate(m[3], m[1], m[2], m[4], m[5], m[6]);
  }
  if (sourceFormat === "eu") {
    const m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
    if (!m) throw new Error("Expected EU format DD/MM/YYYY.");
    return buildDate(m[3], m[2], m[1], m[4], m[5], m[6]);
  }
  if (sourceFormat === "iso" || sourceFormat === "rfc2822") {
    const d = new Date(s);
    if (isNaN(d.getTime())) throw new Error(`Could not parse as ${sourceFormat.toUpperCase()}.`);
    return d;
  }

  // auto
  const isoMatch = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/;
  if (isoMatch.test(s)) {
    const d = new Date(s.replace(" ", "T"));
    if (!isNaN(d.getTime())) return d;
  }
  const slashMatch = s.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (slashMatch) {
    const a = Number(slashMatch[1]);
    const b = Number(slashMatch[2]);
    // Unambiguous cases: first part > 12 means it must be day (EU); otherwise assume US.
    if (a > 12) {
      return buildDate(slashMatch[3], slashMatch[2], slashMatch[1], slashMatch[4], slashMatch[5], slashMatch[6]);
    }
    return buildDate(slashMatch[3], slashMatch[1], slashMatch[2], slashMatch[4], slashMatch[5], slashMatch[6]);
  }
  const generic = new Date(s);
  if (!isNaN(generic.getTime())) return generic;

  throw new Error("Could not parse the date. Try selecting a specific source format.");
}

function buildDate(year, month, day, hour, minute, second) {
  const y = Number(year);
  const mo = Number(month);
  const d = Number(day);
  if (mo < 1 || mo > 12) throw new Error("Month out of range.");
  if (d < 1 || d > 31) throw new Error("Day out of range.");
  const date = new Date(
    y,
    mo - 1,
    d,
    hour ? Number(hour) : 0,
    minute ? Number(minute) : 0,
    second ? Number(second) : 0
  );
  if (date.getMonth() !== mo - 1 || date.getDate() !== d) {
    throw new Error("Invalid calendar date.");
  }
  return date;
}

function pad(n, len = 2) {
  return String(n).padStart(len, "0");
}

function monthName(date, locale, length) {
  try {
    return new Intl.DateTimeFormat(locale || "en-US", { month: length }).format(date);
  } catch {
    throw new Error(`Unrecognized locale "${locale}".`);
  }
}

export function formatWithPattern(date, pattern, locale = "en-US") {
  if (!pattern) throw new Error("Enter an output pattern.");
  const tokens = {
    YYYY: String(date.getFullYear()),
    YY: String(date.getFullYear()).slice(-2),
    MMMM: monthName(date, locale, "long"),
    MMM: monthName(date, locale, "short"),
    MM: pad(date.getMonth() + 1),
    M: String(date.getMonth() + 1),
    DD: pad(date.getDate()),
    D: String(date.getDate()),
    HH: pad(date.getHours()),
    H: String(date.getHours()),
    mm: pad(date.getMinutes()),
    m: String(date.getMinutes()),
    ss: pad(date.getSeconds()),
    s: String(date.getSeconds()),
  };
  const sortedKeys = Object.keys(tokens).sort((a, b) => b.length - a.length);
  const re = new RegExp(sortedKeys.join("|"), "g");
  return pattern.replace(re, (match) => tokens[match]);
}

export function convertDateFormat({ value, sourceFormat = "auto", outputPattern = "YYYY-MM-DD", locale = "en-US" }) {
  const date = parseFlexibleDate(value, sourceFormat);
  return formatWithPattern(date, outputPattern, locale);
}

export const COMMON_LOCALES = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "fr-FR", label: "French" },
  { value: "de-DE", label: "German" },
  { value: "es-ES", label: "Spanish" },
  { value: "it-IT", label: "Italian" },
  { value: "pt-BR", label: "Portuguese (Brazil)" },
  { value: "ja-JP", label: "Japanese" },
  { value: "zh-CN", label: "Chinese (Simplified)" },
  { value: "ko-KR", label: "Korean" },
  { value: "ar-SA", label: "Arabic" },
  { value: "hi-IN", label: "Hindi" },
];
