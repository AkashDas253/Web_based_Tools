function simulatePayoff(debts, extraPayment, order) {
  const queue = debts
    .map((d) => ({ ...d, remaining: d.balance }))
    .sort((a, b) => (order === "avalanche" ? b.apr - a.apr : a.balance - b.balance));

  let months = 0;
  let totalInterest = 0;
  const maxMonths = 1200;
  let pool = extraPayment;

  while (queue.some((d) => d.remaining > 0.01) && months < maxMonths) {
    months++;
    let freedUp = 0;
    for (const d of queue) {
      if (d.remaining <= 0) continue;
      const monthlyRate = d.apr / 100 / 12;
      const interest = d.remaining * monthlyRate;
      totalInterest += interest;
      d.remaining += interest;
    }
    let extra = pool;
    for (const d of queue) {
      if (d.remaining <= 0) continue;
      let payment = Math.min(d.minPayment, d.remaining);
      if (d === queue.find((x) => x.remaining > 0)) {
        payment = Math.min(d.remaining, d.minPayment + extra);
        extra = 0;
      }
      d.remaining -= payment;
      if (d.remaining <= 0.01) {
        freedUp += d.minPayment;
        d.remaining = 0;
      }
    }
    pool += freedUp;
  }

  if (months >= maxMonths && queue.some((d) => d.remaining > 0.01)) {
    throw new Error("payoff not reachable within 100 years at this payment level");
  }

  return { months, totalInterest };
}

export function compareDebtPayoffStrategies({ debts, extraPayment = 0 }) {
  if (!Array.isArray(debts) || debts.length === 0) {
    throw new Error("at least one debt is required");
  }
  for (const d of debts) {
    if (!d || typeof d.name !== "string" || typeof d.balance !== "number" || typeof d.apr !== "number" || typeof d.minPayment !== "number") {
      throw new Error("each debt needs a name, balance, apr and minPayment");
    }
    if (d.balance <= 0) throw new Error(`balance for "${d.name}" must be positive`);
    if (d.apr < 0) throw new Error(`apr for "${d.name}" must be non-negative`);
    if (d.minPayment <= 0) throw new Error(`minimum payment for "${d.name}" must be positive`);
  }
  const extra = Number(extraPayment) || 0;
  if (extra < 0) throw new Error("extra payment must be non-negative");

  const avalanche = simulatePayoff(debts, extra, "avalanche");
  const snowball = simulatePayoff(debts, extra, "snowball");

  return { avalanche, snowball };
}
