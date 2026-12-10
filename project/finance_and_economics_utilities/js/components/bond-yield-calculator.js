import { createToolView } from "./tool-view.js";
import { calculateBondYield } from "../tools/bond-yield-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "bond-yield-calculator",
  title: "Bond Yield Calculator",
  description: "Current yield and approximate yield to maturity for a bond.",
  inputs: [
    { name: "faceValue", label: "Face value", type: "number", default: 1000 },
    { name: "couponRatePct", label: "Annual coupon rate (%)", type: "number" },
    { name: "currentPrice", label: "Current market price", type: "number" },
    { name: "yearsToMaturity", label: "Years to maturity", type: "number" },
  ],
  run(values) {
    if (values.couponRatePct === null || values.currentPrice === null || values.yearsToMaturity === null) {
      return { empty: true };
    }
    const r = calculateBondYield(values);
    return `Annual coupon payment: ${fmt(r.annualCoupon)}\nCurrent yield: ${r.currentYieldPct.toFixed(2)}%\nApproximate yield to maturity: ${r.approxYtmPct.toFixed(2)}%`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
