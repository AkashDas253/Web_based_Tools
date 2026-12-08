export function calculateCAGR({ startValue, endValue, years }) {
  if (typeof startValue !== "number" || !Number.isFinite(startValue) || startValue <= 0) {
    throw new Error("start value must be a positive number");
  }
  if (typeof endValue !== "number" || !Number.isFinite(endValue) || endValue < 0) {
    throw new Error("end value must be a non-negative number");
  }
  const t = Number(years);
  if (!Number.isFinite(t) || t <= 0) throw new Error("years must be a positive number");

  const cagrPct = (Math.pow(endValue / startValue, 1 / t) - 1) * 100;
  return { cagrPct };
}
