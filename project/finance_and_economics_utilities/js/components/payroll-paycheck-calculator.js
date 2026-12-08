import { createToolView } from "./tool-view.js";
import { calculatePaycheck } from "../tools/payroll-paycheck-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "payroll-paycheck-calculator",
  title: "Payroll/Paycheck Calculator",
  description: "Estimate net pay from gross pay and configurable deductions.",
  inputs: [
    { name: "grossPay", label: "Gross pay per period", type: "number" },
    { name: "payFrequency", label: "Pay frequency", type: "select", options: [
      { value: "weekly", label: "Weekly" },
      { value: "biweekly", label: "Biweekly" },
      { value: "semimonthly", label: "Semimonthly" },
      { value: "monthly", label: "Monthly" },
      { value: "annual", label: "Annual" },
    ], default: "monthly" },
    { name: "taxWithholdingPct", label: "Tax withholding (% of gross)", type: "number", default: 0 },
    { name: "retirementContributionPct", label: "Retirement contribution (% of gross)", type: "number", default: 0 },
    { name: "healthInsurancePerPeriod", label: "Health insurance (fixed per period)", type: "number", default: 0 },
    { name: "otherDeductionsPerPeriod", label: "Other deductions (fixed per period)", type: "number", default: 0 },
  ],
  run(values) {
    if (values.grossPay === null) return { empty: true };
    const r = calculatePaycheck(values);
    return `Net pay this period: ${fmt(r.netPay)}\nTotal deductions: ${fmt(r.totalDeductions)}\n  Tax withheld: ${fmt(r.taxWithheld)}\n  Retirement: ${fmt(r.retirementContribution)}\nProjected annual net pay: ${fmt(r.annualNetPay)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
