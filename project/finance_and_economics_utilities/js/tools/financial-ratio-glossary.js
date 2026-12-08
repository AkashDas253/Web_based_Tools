export const RATIOS = [
  { term: "Current Ratio", formula: "Current Assets / Current Liabilities", description: "Measures short-term liquidity: ability to cover liabilities due within a year." },
  { term: "Quick Ratio", formula: "(Current Assets - Inventory) / Current Liabilities", description: "A stricter liquidity measure that excludes inventory." },
  { term: "Debt-to-Equity Ratio", formula: "Total Liabilities / Shareholders' Equity", description: "Shows how much a company relies on debt versus equity financing." },
  { term: "Gross Margin", formula: "(Revenue - COGS) / Revenue", description: "Percentage of revenue remaining after direct production costs." },
  { term: "Net Margin", formula: "Net Income / Revenue", description: "Percentage of revenue remaining after all expenses, interest and taxes." },
  { term: "Return on Equity (ROE)", formula: "Net Income / Shareholders' Equity", description: "Profitability relative to shareholders' invested equity." },
  { term: "Return on Assets (ROA)", formula: "Net Income / Total Assets", description: "How efficiently a company uses its assets to generate profit." },
  { term: "Price-to-Earnings (P/E) Ratio", formula: "Share Price / Earnings per Share", description: "What investors are paying per dollar of a company's earnings." },
  { term: "Dividend Yield", formula: "Annual Dividend per Share / Share Price", description: "Annual dividend income as a percentage of share price." },
  { term: "Interest Coverage Ratio", formula: "EBIT / Interest Expense", description: "Ability to pay interest obligations from operating earnings." },
  { term: "Inventory Turnover", formula: "COGS / Average Inventory", description: "How many times inventory is sold and replaced over a period." },
  { term: "Working Capital", formula: "Current Assets - Current Liabilities", description: "Short-term funds available for day-to-day operations." },
  { term: "Cap Rate", formula: "Net Operating Income / Property Value", description: "Annual return on a real estate investment, independent of financing." },
  { term: "Compound Annual Growth Rate (CAGR)", formula: "(End Value / Start Value)^(1/years) - 1", description: "The smoothed annual growth rate of an investment over a period." },
];

export function searchGlossary(query) {
  if (!query || typeof query !== "string" || query.trim() === "") {
    return RATIOS;
  }
  const q = query.trim().toLowerCase();
  return RATIOS.filter(
    (r) => r.term.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)
  );
}
