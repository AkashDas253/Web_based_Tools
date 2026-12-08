export function calculateInvoiceTotal(lineItems, taxRatePct = 0) {
  if (!Array.isArray(lineItems) || lineItems.length === 0) {
    throw new Error("at least one line item is required");
  }
  let subtotal = 0;
  for (const item of lineItems) {
    if (!item || typeof item.description !== "string" || typeof item.quantity !== "number" || typeof item.unitPrice !== "number") {
      throw new Error("each line item needs a description, quantity and unitPrice");
    }
    if (item.quantity < 0 || item.unitPrice < 0) {
      throw new Error(`quantity and unit price for "${item.description}" must be non-negative`);
    }
    subtotal += item.quantity * item.unitPrice;
  }
  const rate = Number(taxRatePct) || 0;
  if (rate < 0) throw new Error("tax rate must be non-negative");
  const taxAmount = subtotal * (rate / 100);
  return { subtotal, taxAmount, total: subtotal + taxAmount };
}
