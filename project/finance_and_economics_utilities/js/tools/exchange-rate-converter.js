export function convertCurrency({ amount, rate }) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    throw new Error("amount must be a non-negative number");
  }
  if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) {
    throw new Error("exchange rate must be a positive number");
  }
  return { convertedAmount: amount * rate };
}
