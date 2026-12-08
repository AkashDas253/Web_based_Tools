import { createToolView } from "./tool-view.js";
import { calculateAffordability } from "../tools/mortgage-affordability-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "mortgage-affordability-calculator",
  title: "Mortgage Affordability Calculator",
  description: "Estimate the maximum home price you can afford based on your income, debts and a target debt-to-income ratio.",
  inputs: [
    { name: "annualIncome", label: "Annual income", type: "number" },
    { name: "monthlyDebts", label: "Existing monthly debt payments", type: "number", default: 0 },
    { name: "downPayment", label: "Down payment available", type: "number", default: 0 },
    { name: "annualRatePct", label: "Mortgage annual rate (%)", type: "number" },
    { name: "termYears", label: "Mortgage term (years)", type: "number", default: 30 },
    { name: "maxDTIPct", label: "Max debt-to-income ratio (%)", type: "number", default: 36 },
  ],
  run(values) {
    if (values.annualIncome === null || values.annualRatePct === null) return { empty: true };
    const r = calculateAffordability(values);
    return `Max monthly housing payment: ${fmt(r.maxMonthlyHousingPayment)}\nMax loan amount: ${fmt(r.maxPrincipal)}\nMax home price: ${fmt(r.maxHomePrice)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
