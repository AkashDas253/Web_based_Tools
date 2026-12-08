// Solve for monthly contribution needed (given months), or months needed
// (given monthly contribution), with optional monthly interest rate.
export function solveSavingsGoal({ targetAmount, currentSavings = 0, months, monthlyContribution, annualRatePct = 0 }) {
  if (typeof targetAmount !== "number" || !Number.isFinite(targetAmount) || targetAmount < 0) {
    throw new Error("target amount must be a non-negative number");
  }
  if (typeof currentSavings !== "number" || !Number.isFinite(currentSavings) || currentSavings < 0) {
    throw new Error("current savings must be a non-negative number");
  }
  const r = (Number(annualRatePct) || 0) / 100 / 12;
  const remaining = targetAmount - currentSavings;

  if (remaining <= 0) {
    return { alreadyMet: true, remaining: 0 };
  }

  if (months !== null && months !== undefined && months !== "") {
    const n = Number(months);
    if (!Number.isFinite(n) || n <= 0) throw new Error("months must be a positive number");
    let requiredContribution;
    if (r === 0) {
      requiredContribution = remaining / n;
    } else {
      const futureValueOfCurrent = currentSavings * Math.pow(1 + r, n);
      const stillNeeded = targetAmount - futureValueOfCurrent;
      if (stillNeeded <= 0) return { alreadyMet: true, remaining: 0 };
      requiredContribution = stillNeeded * r / (Math.pow(1 + r, n) - 1);
    }
    return { mode: "contribution", months: n, requiredContribution, remaining };
  }

  if (monthlyContribution !== null && monthlyContribution !== undefined && monthlyContribution !== "") {
    const c = Number(monthlyContribution);
    if (!Number.isFinite(c) || c <= 0) throw new Error("monthly contribution must be a positive number");
    if (r === 0) {
      const n = remaining / c;
      return { mode: "months", monthsNeeded: n, remaining };
    }
    // Solve n from future value of annuity + current savings growth = target
    let balance = currentSavings;
    let n = 0;
    const maxMonths = 1200; // 100 years safety cap
    while (balance < targetAmount && n < maxMonths) {
      balance = balance * (1 + r) + c;
      n++;
    }
    if (n >= maxMonths && balance < targetAmount) {
      throw new Error("goal not reachable within 100 years at this contribution rate");
    }
    return { mode: "months", monthsNeeded: n, remaining };
  }

  throw new Error("provide either months or monthly contribution");
}
