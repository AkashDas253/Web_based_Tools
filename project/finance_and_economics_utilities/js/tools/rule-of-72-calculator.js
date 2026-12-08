export function solveRuleOf72({ ratePct, years }) {
  const hasRate = ratePct !== null && ratePct !== undefined && ratePct !== "";
  const hasYears = years !== null && years !== undefined && years !== "";
  if (hasRate === hasYears) {
    throw new Error("provide exactly one of rate or years, leaving the other blank");
  }
  if (hasRate) {
    const r = Number(ratePct);
    if (!Number.isFinite(r) || r <= 0) throw new Error("rate must be a positive number");
    return { mode: "years", years: 72 / r };
  }
  const y = Number(years);
  if (!Number.isFinite(y) || y <= 0) throw new Error("years must be a positive number");
  return { mode: "rate", ratePct: 72 / y };
}
