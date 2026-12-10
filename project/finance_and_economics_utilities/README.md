# Finance & Economics Utilities

## Overview

A browser-based suite of finance and economics calculators, organized by task rather than data type.

Built primarily with vanilla HTML, CSS, and JavaScript (ES modules). No framework, bundler, or build step is required. Calculations run locally in the browser, and `localStorage` is used only to remember inputs between visits.

The application works as a static website and requires no backend.

## Features

- 48 tools across 9 categories
- Dashboard with collapsible, category-based navigation
- Light and dark themes, with system preference detection
- Local input persistence between visits
- Export, import, and clear saved data
- Keyboard-accessible controls and visible focus states
- Static regional reference datasets for 8 regions
- No analytics or server-side data storage

## Tools

### Budgeting & Personal Finance

| Tool | Capabilities | Dependencies |
|---|---|---|
| Budget Planner | Manage income and expense categories; view totals and balance | None |
| Savings Goal Calculator | Calculate required monthly savings or time to reach a goal, with optional interest | None |
| Emergency Fund Calculator | Calculate a target fund and compare it with current savings | None |
| Net Worth Tracker | Manage assets and liabilities; save dated net-worth snapshots | None |
| 50/30/20 Rule Calculator | Divide income into needs, wants, and savings using default or custom ratios | None |

### Loans & Debt

| Tool | Capabilities | Dependencies |
|---|---|---|
| Loan/Amortization Calculator | Calculate monthly payments and a full repayment schedule | None |
| Mortgage Calculator | Estimate monthly payment including taxes, insurance, and PMI | None |
| Debt Payoff Planner | Compare avalanche and snowball repayment strategies | None |
| Credit Card Interest Calculator | Estimate payoff time and total interest at a fixed payment | None |
| Refinance Break-even Calculator | Calculate when payment savings recover closing costs | None |

### Investing

| Tool | Capabilities | Dependencies |
|---|---|---|
| Compound Interest Calculator | Project growth with compounding and optional contributions | None |
| Future Value / Present Value Calculator | Solve for present or future value using a rate and term | None |
| CAGR Calculator | Calculate compound annual growth rate | None |
| Dividend Yield / Reinvestment Calculator | Calculate dividend yield and project reinvestment growth | None |
| Rule of 72 Estimator | Estimate doubling time or the rate needed to reach it | None |
| Dollar-Cost Averaging Simulator | Simulate fixed investments across a user-entered price series | None |
| Portfolio Allocation / Rebalancing Calculator | Manage holdings and calculate trades needed to reach target allocations | None |
| ROI Calculator | Calculate gain/loss and return on investment, with an optional annualized rate | None |
| NPV / IRR Calculator | Calculate net present value and internal rate of return for a cash flow series | None |
| Bond Yield Calculator | Calculate current yield and approximate yield to maturity for a bond | None |

### Retirement

| Tool | Capabilities | Dependencies |
|---|---|---|
| Retirement Savings Projector | Project retirement savings from age, balance, and contributions | None |
| 401(k)/IRA Contribution Calculator | Calculate contributions and employer match; load regional limits | `global_data/retirement-limits/` |
| Withdrawal Rate (4% Rule) Calculator | Calculate annual withdrawals or required retirement savings | None |
| Social Security / Pension Benefit Estimator | Estimate benefits using an editable formula modeled on US Social Security PIA | None |

### Taxes

| Tool | Capabilities | Dependencies |
|---|---|---|
| Income Tax Bracket Calculator | Calculate tax owed, effective rate, and marginal rate using editable brackets | `global_data/tax-brackets/` |
| Effective vs Marginal Rate Calculator | Compare effective and marginal tax rates using editable brackets | `global_data/tax-brackets/` |
| Capital Gains Tax Estimator | Estimate tax using editable short- and long-term rates | `global_data/capital-gains-rates/` |
| Payroll/Paycheck Calculator | Estimate gross-to-net pay with configurable deductions and pay frequencies | None |
| Sales Tax / VAT Calculator | Add tax to an amount, or back tax out of a tax-inclusive total | None |

### Real Estate

| Tool | Capabilities | Dependencies |
|---|---|---|
| Rent vs. Buy Calculator | Compare renting and buying costs over a selected period | None |
| Mortgage Affordability Calculator | Estimate affordable home price from income, debts, and target DTI | None |
| Rental Yield / Cap Rate Calculator | Calculate gross rental yield and net operating cap rate | None |
| Property Appreciation Calculator | Project property value using an annual appreciation rate | None |

### Business & Accounting

| Tool | Capabilities | Dependencies |
|---|---|---|
| Break-even Analysis Calculator | Calculate break-even units and revenue | None |
| Profit Margin Calculator | Calculate gross and net profit margins | None |
| Invoice/Quote Generator | Create invoices and quotes with line items, tax, and print support | None |
| Depreciation Calculator | Generate straight-line or declining-balance schedules | None |
| Markup vs Margin Converter | Convert between markup and profit margin | None |
| Payback Period Calculator | Calculate years to recover an investment, simple or discounted | None |

### Economics Reference

| Tool | Capabilities | Dependencies |
|---|---|---|
| Inflation Adjuster | Adjust values using CPI data and selected years | `global_data/cpi-index/` |
| Real vs Nominal Value Calculator | Convert between nominal and inflation-adjusted values | None |
| Supply/Demand Elasticity Calculator | Calculate price elasticity using the midpoint method | None |
| GDP Growth Rate Calculator | Calculate single-period or annualized GDP growth | None |
| Exchange Rate Converter | Convert currencies using manual rates or a static snapshot | `global_data/exchange-rates/` |

### Formatting / Reference

| Tool | Capabilities | Dependencies |
|---|---|---|
| Currency Formatter | Format currency using `Intl.NumberFormat` | None |
| Number-to-Words Converter | Convert numbers into check-writing format | None |
| Financial Ratio Glossary | Search common financial ratios, formulas, and descriptions | None |
| Percentage Calculator | Calculate percent of a value, percent change, or the base value | None |

## Getting Started

The application uses JavaScript ES modules, so it must be served over HTTP(S). Opening `index.html` directly through `file://` will not work reliably.

From the project directory, start a static server:

```bash
python3 -m http.server 8080
```

Alternatively:

```bash
npx serve .
```

Open `http://localhost:8080` in your browser.

The application can also be hosted on GitHub Pages or another static hosting service.

## Dependencies

No external libraries are currently required.

The project includes a vendor loader registry at `js/tools/vendor.js` for future tools that may need vendored libraries. See `vendor/README.md` if dependencies are added.

## Project Structure

```text
finance_and_economics_utilities/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── ui.js
│   ├── storage.js
│   ├── components/
│   │   ├── dashboard.js
│   │   ├── tool-view.js
│   │   └── [tool components]
│   └── tools/
│       ├── vendor.js
│       └── [calculation modules]
├── global_data/
│   ├── README.md
│   ├── tax-brackets/
│   ├── retirement-limits/
│   ├── capital-gains-rates/
│   ├── cpi-index/
│   └── exchange-rates/
├── vendor/
│   └── README.md
└── tests/
    └── [Node.js test files]
```

## Design Principles

- **Browser-first:** Uses browser-native technologies wherever practical.
- **Local-first:** Calculations and saved inputs remain on the user's device.
- **Lightweight:** No framework, bundler, or backend is required.
- **Modular:** Calculation logic is separated from interface code.
- **Extensible:** New tools can be added without restructuring the application.

## Architecture

The application separates interface code from calculation logic.

- **`app.js`** — registers tools and exposes shared application state, storage, and notifications.
- **`ui.js`** — handles navigation, routing, component mounting, themes, and data export/import/clear.
- **`storage.js`** — provides the only access point to `localStorage`; keys use the `feu:` namespace.
- **`components/`** — contains each tool's interface and event handling.
- **`tools/`** — contains calculation logic without DOM dependencies, allowing direct testing in Node.js.
- **`tool-view.js`** — provides a shared form-and-result interface for simpler calculators.

Complex tools use custom components when they need editable lists, tables, presets, or search interfaces.

### Navigation

The sidebar groups tools by category using a collapsible (`<details>`/`<summary>`) element per category, so the list stays short with 9 categories and 48 tools. Navigating to a tool automatically expands its category.

### Shared Tool View

Simple calculators can use:

```js
createToolView({ id, title, description, inputs, run })
```

- `inputs` defines the fields, types, options, and defaults.
- `run(values)` performs the calculation and returns the result.
- Errors are displayed in the tool interface.
- Inputs can be persisted where appropriate.
- Results update as inputs change.

### Regional Reference Data

Some tools can load static JSON presets from `global_data/`.

These presets provide starting values for tax brackets, retirement limits, capital gains rates, CPI indices, and exchange rates. The values are copied into editable tool fields.

The data is loaded from relative paths within the application. It is not retrieved from a live external API, and no user information is transmitted.

## Adding a Tool

1. Add the calculation module under `js/tools/`.
2. Add its interface component under `js/components/`.
3. Register the tool in `js/app.js`.
4. Add it to the appropriate category in the README.
5. Add Node.js tests under `tests/`.
6. If a library is required, follow the vendoring instructions before using it.

Keep calculation logic independent of the DOM wherever possible.

## Data & Privacy

- All saved application data stays in the browser's `localStorage`.
- Storage keys use the `feu:` prefix.
- No backend, analytics, or external data submission is included.
- File inputs and fields marked as non-persistent are not saved.
- Export creates a JSON file containing saved application data.
- Import merges data from a previously exported file.
- Clear removes the application's saved data after confirmation.

## Running Tests

```bash
node --test
```

Tests cover every calculation module in `js/tools/` and run in plain Node.js (18+), with no browser or server required.

## Browser Support

Designed for current versions of Chrome, Firefox, Safari, and Edge with ES module support.

Clipboard functionality requires a secure context, such as HTTPS or localhost.

## Limitations & Accuracy

- The calculators provide estimates and educational reference values, not professional financial, tax, legal, or investment advice.
- Debt payoff and rent-versus-buy calculations use simplified monthly models and may differ from lender-specific calculations.
- Regional tax, retirement, capital-gains, CPI, and exchange-rate datasets are not all verified official figures.
- Only the US income tax brackets were checked against current reporting when the data was prepared. Other regional figures and datasets are representative approximations or illustrative values.
- Always verify tax, pension, and economic data against authoritative sources before relying on it. Loaded presets are editable starting points, not definitive answers.
- The Social Security / Pension Benefit Estimator models the US Social Security PIA formula. Its parameters are editable, but it does not automatically represent other countries' pension systems.
- The IRR solver uses bisection over a fixed range (-99.99% to 1000%) and reports when no IRR exists in that range (e.g. a cash flow series with no sign change).
- The Exchange Rate Converter uses manual rates or a static snapshot. Its API key field is a placeholder; live exchange-rate retrieval is not implemented.
- The Invoice/Quote Generator uses the browser's native print dialog. A dedicated print stylesheet is not currently included.
- No library-backed tools are currently included, so `vendor/` contains no installed libraries.

## Roadmap

- Replace approximate regional reference datasets with verified, authoritative sources.
- Add optional live exchange-rate retrieval using a user-supplied API key, with appropriate security handling.
- Add a dedicated print stylesheet for invoices and quotes.
