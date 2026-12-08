export function formatCurrency({ amount, currencyCode, locale = "en-US" }) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new Error("amount must be a number");
  }
  if (typeof currencyCode !== "string" || !/^[A-Za-z]{3}$/.test(currencyCode)) {
    throw new Error("currency code must be a 3-letter ISO code, e.g. USD");
  }
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency: currencyCode.toUpperCase() }).format(amount);
  } catch (err) {
    throw new Error(`could not format with locale "${locale}" and currency "${currencyCode}"`);
  }
}
