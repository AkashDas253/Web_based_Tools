export function calculateFutureValue({ presentValue, annualRatePct, years }) {
  if (typeof presentValue !== "number" || !Number.isFinite(presentValue) || presentValue < 0) {
    throw new Error("present value must be a non-negative number");
  }
  if (typeof annualRatePct !== "number" || !Number.isFinite(annualRatePct)) {
    throw new Error("annual rate must be a number");
  }
  const t = Number(years);
  if (!Number.isFinite(t) || t <= 0) throw new Error("years must be a positive number");

  return presentValue * Math.pow(1 + annualRatePct / 100, t);
}

export function calculatePresentValue({ futureValue, annualRatePct, years }) {
  if (typeof futureValue !== "number" || !Number.isFinite(futureValue) || futureValue < 0) {
    throw new Error("future value must be a non-negative number");
  }
  if (typeof annualRatePct !== "number" || !Number.isFinite(annualRatePct)) {
    throw new Error("annual rate must be a number");
  }
  const t = Number(years);
  if (!Number.isFinite(t) || t <= 0) throw new Error("years must be a positive number");

  return futureValue / Math.pow(1 + annualRatePct / 100, t);
}
