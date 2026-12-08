export function calculateAmortization({ principal, annualRatePct, termMonths }) {
  if (typeof principal !== "number" || !Number.isFinite(principal) || principal <= 0) {
    throw new Error("principal must be a positive number");
  }
  if (typeof annualRatePct !== "number" || !Number.isFinite(annualRatePct) || annualRatePct < 0) {
    throw new Error("annual rate must be a non-negative number");
  }
  const n = Number(termMonths);
  if (!Number.isFinite(n) || n <= 0 || !Number.isInteger(n)) {
    throw new Error("term (months) must be a positive whole number");
  }

  const r = annualRatePct / 100 / 12;
  let monthlyPayment;
  if (r === 0) {
    monthlyPayment = principal / n;
  } else {
    monthlyPayment = (principal * r) / (1 - Math.pow(1 + r, -n));
  }

  const schedule = [];
  let balance = principal;
  let totalInterest = 0;
  for (let month = 1; month <= n; month++) {
    const interest = balance * r;
    let principalPaid = monthlyPayment - interest;
    if (month === n) {
      // absorb rounding drift on the final payment
      principalPaid = balance;
    }
    balance = Math.max(0, balance - principalPaid);
    totalInterest += interest;
    schedule.push({
      month,
      payment: month === n ? principalPaid + interest : monthlyPayment,
      principal: principalPaid,
      interest,
      balance,
    });
  }

  return {
    monthlyPayment,
    totalPaid: principal + totalInterest,
    totalInterest,
    schedule,
  };
}
