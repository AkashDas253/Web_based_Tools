export function simulateCreditCardPayoff({ balance, aprPct, monthlyPayment }) {
  if (typeof balance !== "number" || !Number.isFinite(balance) || balance <= 0) {
    throw new Error("balance must be a positive number");
  }
  if (typeof aprPct !== "number" || !Number.isFinite(aprPct) || aprPct < 0) {
    throw new Error("APR must be a non-negative number");
  }
  const payment = Number(monthlyPayment);
  if (!Number.isFinite(payment) || payment <= 0) {
    throw new Error("monthly payment must be a positive number");
  }

  const r = aprPct / 100 / 12;
  const firstInterest = balance * r;
  if (payment <= firstInterest) {
    throw new Error("monthly payment is too low to ever pay off this balance — it does not cover the interest");
  }

  let remaining = balance;
  let months = 0;
  let totalInterest = 0;
  const maxMonths = 1200;
  while (remaining > 0.01 && months < maxMonths) {
    const interest = remaining * r;
    totalInterest += interest;
    remaining += interest;
    const paid = Math.min(payment, remaining);
    remaining -= paid;
    months++;
  }

  return {
    months,
    totalInterest,
    totalPaid: balance + totalInterest,
  };
}
