export function calculatePriceElasticity({ initialPrice, newPrice, initialQuantity, newQuantity }) {
  for (const [name, v] of Object.entries({ initialPrice, newPrice, initialQuantity, newQuantity })) {
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0) {
      throw new Error(`${name} must be a non-negative number`);
    }
  }
  if (initialPrice === newPrice) {
    throw new Error("initial and new price must differ to compute elasticity");
  }
  const avgPrice = (initialPrice + newPrice) / 2;
  const avgQuantity = (initialQuantity + newQuantity) / 2;
  if (avgQuantity === 0) throw new Error("quantities cannot both be zero");

  const pctChangeQuantity = (newQuantity - initialQuantity) / avgQuantity;
  const pctChangePrice = (newPrice - initialPrice) / avgPrice;
  const elasticity = pctChangeQuantity / pctChangePrice;

  return {
    elasticity,
    classification: Math.abs(elasticity) > 1 ? "elastic" : Math.abs(elasticity) < 1 ? "inelastic" : "unit elastic",
  };
}
