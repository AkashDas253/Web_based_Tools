export function calculateBondYield({ faceValue, couponRatePct, currentPrice, yearsToMaturity }) {
  if (typeof faceValue !== "number" || !Number.isFinite(faceValue) || faceValue <= 0) {
    throw new Error("face value must be a positive number");
  }
  if (typeof couponRatePct !== "number" || !Number.isFinite(couponRatePct) || couponRatePct < 0) {
    throw new Error("coupon rate must be a non-negative number");
  }
  if (typeof currentPrice !== "number" || !Number.isFinite(currentPrice) || currentPrice <= 0) {
    throw new Error("current price must be a positive number");
  }
  const n = Number(yearsToMaturity);
  if (!Number.isFinite(n) || n <= 0) throw new Error("years to maturity must be a positive number");

  const annualCoupon = faceValue * (couponRatePct / 100);
  const currentYieldPct = (annualCoupon / currentPrice) * 100;
  const approxYtmPct = ((annualCoupon + (faceValue - currentPrice) / n) / ((faceValue + currentPrice) / 2)) * 100;

  return { annualCoupon, currentYieldPct, approxYtmPct };
}
