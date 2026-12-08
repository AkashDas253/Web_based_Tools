export function calculateDepreciationSchedule({
  assetCost,
  salvageValue = 0,
  usefulLifeYears,
  method = "straight-line",
  decliningRatePct,
}) {
  if (typeof assetCost !== "number" || !Number.isFinite(assetCost) || assetCost <= 0) {
    throw new Error("asset cost must be a positive number");
  }
  const salvage = Number(salvageValue) || 0;
  if (salvage < 0 || salvage >= assetCost) {
    throw new Error("salvage value must be non-negative and less than the asset cost");
  }
  const life = Number(usefulLifeYears);
  if (!Number.isFinite(life) || life <= 0 || !Number.isInteger(life)) {
    throw new Error("useful life (years) must be a positive whole number");
  }
  if (method !== "straight-line" && method !== "declining-balance") {
    throw new Error('method must be "straight-line" or "declining-balance"');
  }

  const schedule = [];
  if (method === "straight-line") {
    const annual = (assetCost - salvage) / life;
    let bookValue = assetCost;
    for (let year = 1; year <= life; year++) {
      bookValue -= annual;
      schedule.push({ year, depreciation: annual, bookValue: Math.max(bookValue, salvage) });
    }
  } else {
    const rate = (Number(decliningRatePct) || 200) / 100 / life;
    let bookValue = assetCost;
    for (let year = 1; year <= life; year++) {
      let depreciation = bookValue * rate;
      if (bookValue - depreciation < salvage) {
        depreciation = bookValue - salvage;
      }
      bookValue -= depreciation;
      schedule.push({ year, depreciation, bookValue });
    }
  }

  return { schedule, totalDepreciation: assetCost - schedule[schedule.length - 1].bookValue };
}
