export function calculatePercentage({ mode, percent, baseValue, newValue }) {
  if (mode === "percentOf") {
    if (typeof percent !== "number" || !Number.isFinite(percent)) throw new Error("percent is required for this mode");
    if (typeof baseValue !== "number" || !Number.isFinite(baseValue)) throw new Error("base value is required for this mode");
    return { result: baseValue * (percent / 100) };
  }
  if (mode === "percentChange") {
    if (typeof baseValue !== "number" || !Number.isFinite(baseValue) || baseValue === 0) {
      throw new Error("a non-zero base value is required for this mode");
    }
    if (typeof newValue !== "number" || !Number.isFinite(newValue)) throw new Error("new value is required for this mode");
    return { result: ((newValue - baseValue) / Math.abs(baseValue)) * 100 };
  }
  if (mode === "findBase") {
    if (typeof percent !== "number" || !Number.isFinite(percent) || percent === 0) {
      throw new Error("a non-zero percent is required for this mode");
    }
    if (typeof newValue !== "number" || !Number.isFinite(newValue)) throw new Error("the known part is required for this mode");
    return { result: newValue / (percent / 100) };
  }
  throw new Error('mode must be "percentOf", "percentChange" or "findBase"');
}
