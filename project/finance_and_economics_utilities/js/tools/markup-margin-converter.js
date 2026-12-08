export function convertMarkupMargin({ mode, valuePct }) {
  if (mode !== "markup" && mode !== "margin") {
    throw new Error('mode must be "markup" or "margin"');
  }
  const v = Number(valuePct);
  if (!Number.isFinite(v) || v < 0) {
    throw new Error("value must be a non-negative number");
  }
  if (mode === "markup") {
    const markup = v / 100;
    const marginPct = (markup / (1 + markup)) * 100;
    return { marginPct, markupPct: v };
  }
  if (v >= 100) throw new Error("margin percent must be less than 100");
  const margin = v / 100;
  const markupPct = (margin / (1 - margin)) * 100;
  return { markupPct, marginPct: v };
}
