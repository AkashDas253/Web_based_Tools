export function adjustForInflation({ amount, startIndex, endIndex }) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    throw new Error("amount must be a non-negative number");
  }
  if (typeof startIndex !== "number" || !Number.isFinite(startIndex) || startIndex <= 0) {
    throw new Error("start index (CPI) must be a positive number");
  }
  if (typeof endIndex !== "number" || !Number.isFinite(endIndex) || endIndex <= 0) {
    throw new Error("end index (CPI) must be a positive number");
  }
  const adjustedAmount = amount * (endIndex / startIndex);
  return { adjustedAmount, cumulativeInflationPct: (endIndex / startIndex - 1) * 100 };
}
