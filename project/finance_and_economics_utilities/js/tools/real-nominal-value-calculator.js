// Self-contained: duplicates simple compounding math rather than importing
// another tool, per the suite's tool-isolation rule.
export function convertRealNominal({ mode, amount, inflationRatePct, years }) {
  if (mode !== "nominalToReal" && mode !== "realToNominal") {
    throw new Error('mode must be "nominalToReal" or "realToNominal"');
  }
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    throw new Error("amount must be a non-negative number");
  }
  if (typeof inflationRatePct !== "number" || !Number.isFinite(inflationRatePct)) {
    throw new Error("inflation rate must be a number");
  }
  const t = Number(years);
  if (!Number.isFinite(t) || t < 0) throw new Error("years must be a non-negative number");

  const factor = Math.pow(1 + inflationRatePct / 100, t);
  const result = mode === "nominalToReal" ? amount / factor : amount * factor;
  return { result };
}
