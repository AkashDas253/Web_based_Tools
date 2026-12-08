import { createToolView } from "./tool-view.js";
import { simulateDollarCostAveraging } from "../tools/dollar-cost-averaging-simulator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function parsePrices(text) {
  return String(text)
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map(Number);
}

const view = createToolView({
  id: "dollar-cost-averaging-simulator",
  title: "Dollar-Cost Averaging Simulator",
  description: "Enter a comma- or line-separated list of prices per period and a fixed investment amount to see the outcome of investing the same amount each period.",
  inputs: [
    { name: "prices", label: "Prices per period (comma or newline separated)", type: "textarea" },
    { name: "investmentPerPeriod", label: "Investment per period", type: "number" },
  ],
  run(values) {
    if (!values.prices || values.investmentPerPeriod === null) return { empty: true };
    const prices = parsePrices(values.prices);
    const r = simulateDollarCostAveraging({ prices, investmentPerPeriod: values.investmentPerPeriod });
    return `Total invested: ${fmt(r.totalInvested)}\nTotal units bought: ${r.totalUnits.toFixed(4)}\nAverage cost per unit: ${fmt(r.averageCost)}\nFinal value (at last price): ${fmt(r.finalValue)}\nGain/loss: ${fmt(r.gain)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
