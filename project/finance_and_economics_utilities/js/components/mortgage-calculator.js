import { createToolView } from "./tool-view.js";
import { calculateMortgagePayment } from "../tools/mortgage-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "mortgage-calculator",
  title: "Mortgage Calculator",
  description: "Estimate your total monthly mortgage payment including taxes, insurance and PMI.",
  inputs: [
    { name: "homePrice", label: "Home price", type: "number" },
    { name: "downPayment", label: "Down payment", type: "number", default: 0 },
    { name: "annualRatePct", label: "Annual interest rate (%)", type: "number" },
    { name: "termYears", label: "Loan term (years)", type: "number", default: 30 },
    { name: "annualPropertyTax", label: "Annual property tax", type: "number", default: 0 },
    { name: "annualInsurance", label: "Annual home insurance", type: "number", default: 0 },
    { name: "monthlyPMI", label: "Monthly PMI", type: "number", default: 0 },
  ],
  run(values) {
    if (values.homePrice === null || values.annualRatePct === null) return { empty: true };
    const r = calculateMortgagePayment(values);
    return `Principal & interest: ${fmt(r.principalAndInterest)}\nProperty tax: ${fmt(r.monthlyTax)}\nInsurance: ${fmt(r.monthlyInsurance)}\nPMI: ${fmt(r.pmi)}\nTotal monthly payment: ${fmt(r.totalMonthly)}\nTotal interest over loan term: ${fmt(r.totalInterest)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
