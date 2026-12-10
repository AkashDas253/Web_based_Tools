import * as storage from "./storage.js";
import { initUI } from "./ui.js";

// Registry: grouped, group entries stay adjacent.
// Each entry: { id, title, group, summary, component: () => import(...) }
export const registry = [
  // --- Budgeting & Personal Finance ---
  {
    id: "budget-planner",
    title: "Budget Planner",
    group: "Budgeting & Personal Finance",
    summary: "Track income and categorized expenses.",
    component: () => import("./components/budget-planner.js"),
  },
  {
    id: "savings-goal-calculator",
    title: "Savings Goal Calculator",
    group: "Budgeting & Personal Finance",
    summary: "Find the monthly contribution or time needed for a goal.",
    component: () => import("./components/savings-goal-calculator.js"),
  },
  {
    id: "emergency-fund-calculator",
    title: "Emergency Fund Calculator",
    group: "Budgeting & Personal Finance",
    summary: "Target fund size based on monthly expenses.",
    component: () => import("./components/emergency-fund-calculator.js"),
  },
  {
    id: "net-worth-tracker",
    title: "Net Worth Tracker",
    group: "Budgeting & Personal Finance",
    summary: "Track assets and liabilities over time.",
    component: () => import("./components/net-worth-tracker.js"),
  },
  {
    id: "fifty-thirty-twenty-rule-calculator",
    title: "50/30/20 Rule Calculator",
    group: "Budgeting & Personal Finance",
    summary: "Split income into needs, wants and savings.",
    component: () => import("./components/fifty-thirty-twenty-rule-calculator.js"),
  },

  // --- Loans & Debt ---
  {
    id: "loan-amortization-calculator",
    title: "Loan/Amortization Calculator",
    group: "Loans & Debt",
    summary: "Monthly payment and full schedule for a fixed-rate loan.",
    component: () => import("./components/loan-amortization-calculator.js"),
  },
  {
    id: "mortgage-calculator",
    title: "Mortgage Calculator",
    group: "Loans & Debt",
    summary: "Monthly payment including taxes, insurance and PMI.",
    component: () => import("./components/mortgage-calculator.js"),
  },
  {
    id: "debt-payoff-planner",
    title: "Debt Payoff Planner",
    group: "Loans & Debt",
    summary: "Compare avalanche vs. snowball payoff strategies.",
    component: () => import("./components/debt-payoff-planner.js"),
  },
  {
    id: "credit-card-interest-calculator",
    title: "Credit Card Interest Calculator",
    group: "Loans & Debt",
    summary: "See how long a fixed payment takes to clear a balance.",
    component: () => import("./components/credit-card-interest-calculator.js"),
  },
  {
    id: "refinance-break-even-calculator",
    title: "Refinance Break-even Calculator",
    group: "Loans & Debt",
    summary: "Months needed to recoup refinance closing costs.",
    component: () => import("./components/refinance-break-even-calculator.js"),
  },

  // --- Investing ---
  {
    id: "compound-interest-calculator",
    title: "Compound Interest Calculator",
    group: "Investing",
    summary: "Project growth with compounding and monthly contributions.",
    component: () => import("./components/compound-interest-calculator.js"),
  },
  {
    id: "future-present-value-calculator",
    title: "Future Value / Present Value Calculator",
    group: "Investing",
    summary: "Solve for a future value or a present value.",
    component: () => import("./components/future-present-value-calculator.js"),
  },
  {
    id: "cagr-calculator",
    title: "CAGR Calculator",
    group: "Investing",
    summary: "Compound annual growth rate between a start and end value.",
    component: () => import("./components/cagr-calculator.js"),
  },
  {
    id: "dividend-yield-calculator",
    title: "Dividend Yield / Reinvestment Calculator",
    group: "Investing",
    summary: "Current yield plus an optional DRIP growth projection.",
    component: () => import("./components/dividend-yield-calculator.js"),
  },
  {
    id: "rule-of-72-calculator",
    title: "Rule of 72 Estimator",
    group: "Investing",
    summary: "Estimate doubling time or required rate of return.",
    component: () => import("./components/rule-of-72-calculator.js"),
  },
  {
    id: "dollar-cost-averaging-simulator",
    title: "Dollar-Cost Averaging Simulator",
    group: "Investing",
    summary: "Outcome of investing a fixed amount across a price series.",
    component: () => import("./components/dollar-cost-averaging-simulator.js"),
  },
  {
    id: "portfolio-allocation-calculator",
    title: "Portfolio Allocation / Rebalancing Calculator",
    group: "Investing",
    summary: "What to buy or sell to hit target allocation percentages.",
    component: () => import("./components/portfolio-allocation-calculator.js"),
  },
  {
    id: "roi-calculator",
    title: "ROI Calculator",
    group: "Investing",
    summary: "Return on investment from amount invested and final value.",
    component: () => import("./components/roi-calculator.js"),
  },
  {
    id: "npv-irr-calculator",
    title: "NPV / IRR Calculator",
    group: "Investing",
    summary: "Net present value and internal rate of return on a cash flow series.",
    component: () => import("./components/npv-irr-calculator.js"),
  },
  {
    id: "bond-yield-calculator",
    title: "Bond Yield Calculator",
    group: "Investing",
    summary: "Current yield and approximate yield to maturity for a bond.",
    component: () => import("./components/bond-yield-calculator.js"),
  },

  // --- Retirement ---
  {
    id: "retirement-savings-projector",
    title: "Retirement Savings Projector",
    group: "Retirement",
    summary: "Projects your balance at retirement from age, savings and contributions.",
    component: () => import("./components/retirement-savings-projector.js"),
  },
  {
    id: "retirement-contribution-calculator",
    title: "401(k)/IRA Contribution Calculator",
    group: "Retirement",
    summary: "Contribution and employer match, with a loadable reference limit by region.",
    component: () => import("./components/retirement-contribution-calculator.js"),
  },
  {
    id: "withdrawal-rate-calculator",
    title: "Withdrawal Rate (4% Rule) Calculator",
    group: "Retirement",
    summary: "Safe annual withdrawal, or savings needed for a target income.",
    component: () => import("./components/withdrawal-rate-calculator.js"),
  },
  {
    id: "social-security-estimator",
    title: "Social Security / Pension Benefit Estimator",
    group: "Retirement",
    summary: "Configurable bend-point benefit estimate (US-style formula).",
    component: () => import("./components/social-security-estimator.js"),
  },

  // --- Taxes ---
  {
    id: "income-tax-bracket-calculator",
    title: "Income Tax Bracket Calculator",
    group: "Taxes",
    summary: "Editable bracket table with a loadable preset by region.",
    component: () => import("./components/income-tax-bracket-calculator.js"),
  },
  {
    id: "effective-marginal-rate-calculator",
    title: "Effective vs Marginal Rate Calculator",
    group: "Taxes",
    summary: "Compares your average tax rate to your rate on the next dollar.",
    component: () => import("./components/effective-marginal-rate-calculator.js"),
  },
  {
    id: "capital-gains-tax-calculator",
    title: "Capital Gains Tax Estimator",
    group: "Taxes",
    summary: "Tax on a gain by holding period, with a loadable preset by region.",
    component: () => import("./components/capital-gains-tax-calculator.js"),
  },
  {
    id: "payroll-paycheck-calculator",
    title: "Payroll/Paycheck Calculator",
    group: "Taxes",
    summary: "Gross-to-net pay with configurable deductions.",
    component: () => import("./components/payroll-paycheck-calculator.js"),
  },
  {
    id: "sales-tax-calculator",
    title: "Sales Tax / VAT Calculator",
    group: "Taxes",
    summary: "Add tax to an amount, or back tax out of a tax-inclusive total.",
    component: () => import("./components/sales-tax-calculator.js"),
  },

  // --- Real Estate ---
  {
    id: "rent-vs-buy-calculator",
    title: "Rent vs. Buy Calculator",
    group: "Real Estate",
    summary: "Total cost of renting vs. buying over a chosen horizon.",
    component: () => import("./components/rent-vs-buy-calculator.js"),
  },
  {
    id: "mortgage-affordability-calculator",
    title: "Mortgage Affordability Calculator",
    group: "Real Estate",
    summary: "Max home price from income, debts and a target DTI ratio.",
    component: () => import("./components/mortgage-affordability-calculator.js"),
  },
  {
    id: "rental-yield-calculator",
    title: "Rental Yield / Cap Rate Calculator",
    group: "Real Estate",
    summary: "Gross yield and net operating cap rate for a rental property.",
    component: () => import("./components/rental-yield-calculator.js"),
  },
  {
    id: "property-appreciation-calculator",
    title: "Property Appreciation Calculator",
    group: "Real Estate",
    summary: "Projects a property's future value at a steady growth rate.",
    component: () => import("./components/property-appreciation-calculator.js"),
  },

  // --- Business & Accounting ---
  {
    id: "break-even-calculator",
    title: "Break-even Analysis Calculator",
    group: "Business & Accounting",
    summary: "Sales volume needed to cover fixed and variable costs.",
    component: () => import("./components/break-even-calculator.js"),
  },
  {
    id: "profit-margin-calculator",
    title: "Profit Margin Calculator",
    group: "Business & Accounting",
    summary: "Gross and net margins from revenue, COGS and expenses.",
    component: () => import("./components/profit-margin-calculator.js"),
  },
  {
    id: "invoice-quote-generator",
    title: "Invoice/Quote Generator",
    group: "Business & Accounting",
    summary: "Editable line items, totals, and a local print/PDF action.",
    component: () => import("./components/invoice-quote-generator.js"),
  },
  {
    id: "depreciation-calculator",
    title: "Depreciation Calculator",
    group: "Business & Accounting",
    summary: "Straight-line or declining-balance depreciation schedule.",
    component: () => import("./components/depreciation-calculator.js"),
  },
  {
    id: "markup-margin-converter",
    title: "Markup vs Margin Converter",
    group: "Business & Accounting",
    summary: "Converts between markup-on-cost and margin-on-price.",
    component: () => import("./components/markup-margin-converter.js"),
  },
  {
    id: "payback-period-calculator",
    title: "Payback Period Calculator",
    group: "Business & Accounting",
    summary: "Years to recover an investment, simple or discounted.",
    component: () => import("./components/payback-period-calculator.js"),
  },

  // --- Economics Reference ---
  {
    id: "inflation-adjuster",
    title: "Inflation Adjuster",
    group: "Economics Reference",
    summary: "CPI-based adjustment, with a loadable illustrative index by region.",
    component: () => import("./components/inflation-adjuster.js"),
  },
  {
    id: "real-nominal-value-calculator",
    title: "Real vs Nominal Value Calculator",
    group: "Economics Reference",
    summary: "Converts between nominal and inflation-adjusted real values.",
    component: () => import("./components/real-nominal-value-calculator.js"),
  },
  {
    id: "supply-demand-elasticity-calculator",
    title: "Supply/Demand Elasticity Calculator",
    group: "Economics Reference",
    summary: "Price elasticity of demand via the midpoint method.",
    component: () => import("./components/supply-demand-elasticity-calculator.js"),
  },
  {
    id: "gdp-growth-rate-calculator",
    title: "GDP Growth Rate Calculator",
    group: "Economics Reference",
    summary: "Single-period or annualized GDP growth rate.",
    component: () => import("./components/gdp-growth-rate-calculator.js"),
  },
  {
    id: "exchange-rate-converter",
    title: "Exchange Rate Converter",
    group: "Economics Reference",
    summary: "Manual-rate conversion, with a loadable static snapshot.",
    component: () => import("./components/exchange-rate-converter.js"),
  },

  // --- Formatting / Reference ---
  {
    id: "currency-formatter",
    title: "Currency Formatter",
    group: "Formatting / Reference",
    summary: "Locale-aware currency string formatting.",
    component: () => import("./components/currency-formatter.js"),
  },
  {
    id: "number-to-words-converter",
    title: "Number-to-Words Converter",
    group: "Formatting / Reference",
    summary: "Spells out a number, check-writing style.",
    component: () => import("./components/number-to-words-converter.js"),
  },
  {
    id: "financial-ratio-glossary",
    title: "Financial Ratio Glossary",
    group: "Formatting / Reference",
    summary: "Searchable reference of common financial ratios and formulas.",
    component: () => import("./components/financial-ratio-glossary.js"),
  },
  {
    id: "percentage-calculator",
    title: "Percentage Calculator",
    group: "Formatting / Reference",
    summary: "Percent of a value, percent change, or finding the base value.",
    component: () => import("./components/percentage-calculator.js"),
  },
];

export const app = {
  state: {
    get(key, fallback) {
      return storage.get(`state:${key}`, fallback);
    },
    set(key, value) {
      return storage.set(`state:${key}`, value);
    },
  },
  storage,
  notify(message, type = "info") {
    document.dispatchEvent(new CustomEvent("app:notify", { detail: { message, type } }));
  },
};

initUI(app, registry);
