import { createToolView } from "./tool-view.js";
import { compareRentVsBuy } from "../tools/rent-vs-buy-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "rent-vs-buy-calculator",
  title: "Rent vs. Buy Calculator",
  description: "Compares the total cost of renting against buying over a chosen horizon, accounting for equity and appreciation.",
  inputs: [
    { name: "monthlyRent", label: "Current monthly rent", type: "number" },
    { name: "homePrice", label: "Home price", type: "number" },
    { name: "downPaymentPct", label: "Down payment (%)", type: "number", default: 20 },
    { name: "annualRatePct", label: "Mortgage annual rate (%)", type: "number" },
    { name: "termYears", label: "Mortgage term (years)", type: "number", default: 30 },
    { name: "years", label: "Comparison horizon (years)", type: "number", default: 10 },
    { name: "annualPropertyTax", label: "Annual property tax", type: "number", default: 0 },
    { name: "annualHomeInsurance", label: "Annual home insurance", type: "number", default: 0 },
    { name: "annualMaintenancePct", label: "Annual maintenance (% of home price)", type: "number", default: 1 },
    { name: "annualRentIncreasePct", label: "Annual rent increase (%)", type: "number", default: 3 },
    { name: "annualHomeAppreciationPct", label: "Annual home appreciation (%)", type: "number", default: 3 },
  ],
  run(values) {
    if (values.monthlyRent === null || values.homePrice === null || values.annualRatePct === null) return { empty: true };
    const r = compareRentVsBuy(values);
    return `Total rent cost over ${values.years} years: ${fmt(r.totalRentCost)}\nNet cost of buying: ${fmt(r.netCostOfBuying)}\n  (Total buying costs: ${fmt(r.totalBuyingCosts)}, equity built: ${fmt(r.equityBuilt)}, appreciation gain: ${fmt(r.homeAppreciationGain)})\n\nCheaper option over this horizon: ${r.cheaperOption}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
