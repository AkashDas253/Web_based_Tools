import { createToolView } from "./tool-view.js";
import { calculateSalesTax } from "../tools/sales-tax-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "sales-tax-calculator",
  title: "Sales Tax / VAT Calculator",
  description: "Add tax to a pre-tax amount, or back tax out of a tax-inclusive amount.",
  inputs: [
    { name: "amount", label: "Amount", type: "number" },
    { name: "taxRatePct", label: "Tax rate (%)", type: "number" },
    { name: "amountIncludesTax", label: "This amount already includes tax", type: "checkbox", default: false },
  ],
  run(values) {
    if (values.amount === null || values.taxRatePct === null) return { empty: true };
    const r = calculateSalesTax(values);
    return `Pre-tax amount: ${fmt(r.preTaxAmount)}\nTax amount: ${fmt(r.taxAmount)}\nTotal: ${fmt(r.totalAmount)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
