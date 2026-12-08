import { createToolView } from "./tool-view.js";
import { calculateDepreciationSchedule } from "../tools/depreciation-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "depreciation-calculator",
  title: "Depreciation Calculator",
  description: "Straight-line or declining-balance depreciation schedule for an asset.",
  inputs: [
    { name: "assetCost", label: "Asset cost", type: "number" },
    { name: "salvageValue", label: "Salvage value", type: "number", default: 0 },
    { name: "usefulLifeYears", label: "Useful life (years)", type: "number" },
    { name: "method", label: "Method", type: "select", options: [
      { value: "straight-line", label: "Straight-line" },
      { value: "declining-balance", label: "Declining balance" },
    ], default: "straight-line" },
    { name: "decliningRatePct", label: "Declining balance rate (%, e.g. 200 for double-declining)", type: "number", default: 200 },
  ],
  run(values) {
    if (values.assetCost === null || values.usefulLifeYears === null) return { empty: true };
    const r = calculateDepreciationSchedule(values);
    return {
      text: `Total depreciation over ${r.schedule.length} years: ${fmt(r.totalDepreciation)}`,
      rich(el) {
        const rows = r.schedule.map((s) => `<tr><td>${s.year}</td><td>${fmt(s.depreciation)}</td><td>${fmt(s.bookValue)}</td></tr>`).join("");
        el.innerHTML = `<table><thead><tr><th>Year</th><th>Depreciation</th><th>Book value</th></tr></thead><tbody>${rows}</tbody></table>`;
      },
    };
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
