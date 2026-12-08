export function calculateDividendYield({ pricePerShare, annualDividendPerShare }) {
  if (typeof pricePerShare !== "number" || !Number.isFinite(pricePerShare) || pricePerShare <= 0) {
    throw new Error("price per share must be a positive number");
  }
  if (typeof annualDividendPerShare !== "number" || !Number.isFinite(annualDividendPerShare) || annualDividendPerShare < 0) {
    throw new Error("annual dividend per share must be a non-negative number");
  }
  return { yieldPct: (annualDividendPerShare / pricePerShare) * 100 };
}

// Simple DRIP projection: dividends are reinvested each year at the then
// current price (price assumed to grow at priceGrowthPct), dividend per
// share grows at dividendGrowthPct.
export function projectDripGrowth({
  shares,
  pricePerShare,
  annualDividendPerShare,
  years,
  dividendGrowthPct = 0,
  priceGrowthPct = 0,
}) {
  if (typeof shares !== "number" || !Number.isFinite(shares) || shares <= 0) {
    throw new Error("shares must be a positive number");
  }
  if (typeof pricePerShare !== "number" || !Number.isFinite(pricePerShare) || pricePerShare <= 0) {
    throw new Error("price per share must be a positive number");
  }
  if (typeof annualDividendPerShare !== "number" || !Number.isFinite(annualDividendPerShare) || annualDividendPerShare < 0) {
    throw new Error("annual dividend per share must be a non-negative number");
  }
  const t = Number(years);
  if (!Number.isFinite(t) || t <= 0 || !Number.isInteger(t)) {
    throw new Error("years must be a positive whole number");
  }

  let currentShares = shares;
  let price = pricePerShare;
  let dividendPerShare = annualDividendPerShare;

  for (let y = 0; y < t; y++) {
    const totalDividend = currentShares * dividendPerShare;
    currentShares += totalDividend / price;
    price *= 1 + priceGrowthPct / 100;
    dividendPerShare *= 1 + dividendGrowthPct / 100;
  }

  return {
    finalShares: currentShares,
    finalPrice: price,
    finalValue: currentShares * price,
  };
}
