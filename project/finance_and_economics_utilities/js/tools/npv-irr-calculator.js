function validateCashFlows(initialInvestment, cashFlows) {
  if (typeof initialInvestment !== "number" || !Number.isFinite(initialInvestment) || initialInvestment < 0) {
    throw new Error("initial investment must be a non-negative number");
  }
  if (!Array.isArray(cashFlows) || cashFlows.length === 0) {
    throw new Error("at least one period's cash flow is required");
  }
  for (const cf of cashFlows) {
    if (typeof cf !== "number" || !Number.isFinite(cf)) {
      throw new Error("every cash flow must be a number");
    }
  }
}

export function calculateNPV({ initialInvestment, cashFlows, discountRatePct }) {
  validateCashFlows(initialInvestment, cashFlows);
  if (typeof discountRatePct !== "number" || !Number.isFinite(discountRatePct) || discountRatePct <= -100) {
    throw new Error("discount rate must be a number greater than -100");
  }
  const r = discountRatePct / 100;
  let npv = -initialInvestment;
  cashFlows.forEach((cf, i) => {
    npv += cf / Math.pow(1 + r, i + 1);
  });
  return { npv };
}

function npvAtRate(initialInvestment, cashFlows, r) {
  let npv = -initialInvestment;
  cashFlows.forEach((cf, i) => {
    npv += cf / Math.pow(1 + r, i + 1);
  });
  return npv;
}

export function calculateIRR({ initialInvestment, cashFlows }) {
  validateCashFlows(initialInvestment, cashFlows);

  let low = -0.9999;
  let high = 10; // 1000%
  const npvLow = npvAtRate(initialInvestment, cashFlows, low);
  const npvHigh = npvAtRate(initialInvestment, cashFlows, high);

  if (npvLow === 0) return { irrPct: low * 100 };
  if (npvHigh === 0) return { irrPct: high * 100 };
  if ((npvLow > 0) === (npvHigh > 0)) {
    throw new Error("no IRR found in the searched range (-99.99% to 1000%) — cash flows may not change sign");
  }

  for (let i = 0; i < 200; i++) {
    const mid = (low + high) / 2;
    const npvMid = npvAtRate(initialInvestment, cashFlows, mid);
    if (Math.abs(npvMid) < 1e-7 || high - low < 1e-10) {
      return { irrPct: mid * 100 };
    }
    if ((npvMid > 0) === (npvLow > 0)) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return { irrPct: ((low + high) / 2) * 100 };
}
