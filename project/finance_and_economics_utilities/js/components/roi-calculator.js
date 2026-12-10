import { createToolView } from "./tool-view.js";
import { calculateROI } from "../tools/roi-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "roi-calculator",
  title: "ROI Calculator",
  description: "Return on investment from what you put in and what you got back. Add a holding period to also see an annualized rate.",
  inputs: [
    { name: "initialInvestment", label: "Amount invested", type: "number" },
    { name: "finalValue", label: "Final value received", type: "number" },
    { name: "years", label: "Holding period in years (optional, for annualized ROI)", type: "number" },
  ],
  run(values) {
    if (values.initialInvestment === null || values.finalValue === null) return { empty: true };
    const r = calculateROI(values);
    let text = `Gain/loss: ${fmt(r.totalGainLoss)}\nROI: ${r.roiPct.toFixed(2)}%`;
    if (r.annualizedRoiPct !== undefined) {
      text += `\nAnnualized ROI: ${r.annualizedRoiPct.toFixed(2)}%`;
    }
    return text;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
