import { createToolView } from "./tool-view.js";
import { splitBudget } from "../tools/fifty-thirty-twenty-rule-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "fifty-thirty-twenty-rule-calculator",
  title: "50/30/20 Rule Calculator",
  description: "Split take-home income into needs, wants and savings using customizable ratios.",
  inputs: [
    { name: "income", label: "Monthly take-home income", type: "number" },
    { name: "needsPct", label: "Needs %", type: "number", default: 50 },
    { name: "wantsPct", label: "Wants %", type: "number", default: 30 },
    { name: "savingsPct", label: "Savings %", type: "number", default: 20 },
  ],
  run(values) {
    if (values.income === null) return { empty: true };
    const ratios = {
      needs: (values.needsPct ?? 50) / 100,
      wants: (values.wantsPct ?? 30) / 100,
      savings: (values.savingsPct ?? 20) / 100,
    };
    const result = splitBudget(values.income, ratios);
    return `Needs: ${fmt(result.needs)}\nWants: ${fmt(result.wants)}\nSavings: ${fmt(result.savings)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
