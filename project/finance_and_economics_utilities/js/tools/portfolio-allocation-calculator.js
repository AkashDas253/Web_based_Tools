export function calculateRebalancing(holdings) {
  if (!Array.isArray(holdings) || holdings.length === 0) {
    throw new Error("at least one holding is required");
  }
  let totalValue = 0;
  let totalTargetPct = 0;
  for (const h of holdings) {
    if (!h || typeof h.name !== "string" || typeof h.currentValue !== "number" || typeof h.targetPct !== "number") {
      throw new Error("each holding needs a name, currentValue and targetPct");
    }
    if (h.currentValue < 0) throw new Error(`current value for "${h.name}" must be non-negative`);
    if (h.targetPct < 0) throw new Error(`target percent for "${h.name}" must be non-negative`);
    totalValue += h.currentValue;
    totalTargetPct += h.targetPct;
  }
  if (Math.abs(totalTargetPct - 100) > 0.01) {
    throw new Error("target percentages must add up to 100");
  }

  const rows = holdings.map((h) => {
    const targetValue = (h.targetPct / 100) * totalValue;
    const currentPct = totalValue > 0 ? (h.currentValue / totalValue) * 100 : 0;
    return {
      name: h.name,
      currentValue: h.currentValue,
      currentPct,
      targetPct: h.targetPct,
      targetValue,
      adjustment: targetValue - h.currentValue,
    };
  });

  return { totalValue, rows };
}
