import { createToolView } from "./tool-view.js";
import { calculateDividendYield, projectDripGrowth } from "../tools/dividend-yield-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "dividend-yield-calculator",
  title: "Dividend Yield / Reinvestment Calculator",
  description: "Calculate current yield, and optionally project share growth with dividends reinvested (DRIP).",
  inputs: [
    { name: "shares", label: "Shares held", type: "number", default: 1 },
    { name: "pricePerShare", label: "Price per share", type: "number" },
    { name: "annualDividendPerShare", label: "Annual dividend per share", type: "number" },
    { name: "years", label: "Years to project (optional, whole number)", type: "number" },
    { name: "dividendGrowthPct", label: "Annual dividend growth (%, optional)", type: "number", default: 0 },
    { name: "priceGrowthPct", label: "Annual price growth (%, optional)", type: "number", default: 0 },
  ],
  run(values) {
    if (values.pricePerShare === null || values.annualDividendPerShare === null) return { empty: true };
    const yieldResult = calculateDividendYield(values);
    let text = `Current yield: ${yieldResult.yieldPct.toFixed(2)}%`;
    if (values.years !== null) {
      const drip = projectDripGrowth(values);
      text += `\n\nAfter ${values.years} years with dividends reinvested:\nShares: ${fmt(drip.finalShares)}\nPrice per share: ${fmt(drip.finalPrice)}\nTotal value: ${fmt(drip.finalValue)}`;
    }
    return text;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
