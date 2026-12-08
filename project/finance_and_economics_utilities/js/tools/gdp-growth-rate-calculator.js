export function calculateGdpGrowth({ startGdp, endGdp, years = 1 }) {
  if (typeof startGdp !== "number" || !Number.isFinite(startGdp) || startGdp <= 0) {
    throw new Error("starting GDP must be a positive number");
  }
  if (typeof endGdp !== "number" || !Number.isFinite(endGdp) || endGdp < 0) {
    throw new Error("ending GDP must be a non-negative number");
  }
  const t = Number(years);
  if (!Number.isFinite(t) || t <= 0) throw new Error("years must be a positive number");

  if (t === 1) {
    return { growthRatePct: ((endGdp - startGdp) / startGdp) * 100, mode: "single-period" };
  }
  const cagrPct = (Math.pow(endGdp / startGdp, 1 / t) - 1) * 100;
  return { growthRatePct: cagrPct, mode: "annualized" };
}
