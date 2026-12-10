export function calculateSalesTax({ amount, taxRatePct, amountIncludesTax = false }) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    throw new Error("amount must be a non-negative number");
  }
  if (typeof taxRatePct !== "number" || !Number.isFinite(taxRatePct) || taxRatePct < 0) {
    throw new Error("tax rate must be a non-negative number");
  }

  if (amountIncludesTax) {
    const preTaxAmount = amount / (1 + taxRatePct / 100);
    return { preTaxAmount, taxAmount: amount - preTaxAmount, totalAmount: amount };
  }
  const taxAmount = amount * (taxRatePct / 100);
  return { preTaxAmount: amount, taxAmount, totalAmount: amount + taxAmount };
}
