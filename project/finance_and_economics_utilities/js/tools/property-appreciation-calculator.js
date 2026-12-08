export function calculatePropertyAppreciation({ currentValue, annualAppreciationPct, years }) {
  if (typeof currentValue !== "number" || !Number.isFinite(currentValue) || currentValue <= 0) {
    throw new Error("current value must be a positive number");
  }
  if (typeof annualAppreciationPct !== "number" || !Number.isFinite(annualAppreciationPct)) {
    throw new Error("annual appreciation rate must be a number");
  }
  const t = Number(years);
  if (!Number.isFinite(t) || t <= 0) throw new Error("years must be a positive number");

  const futureValue = currentValue * Math.pow(1 + annualAppreciationPct / 100, t);
  return { futureValue, totalAppreciation: futureValue - currentValue };
}
