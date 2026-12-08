import { createToolView } from "./tool-view.js";
import { convertMarkupMargin } from "../tools/markup-margin-converter.js";

const view = createToolView({
  id: "markup-margin-converter",
  title: "Markup vs Margin Converter",
  description: "Converts between markup percentage (on cost) and margin percentage (on price).",
  inputs: [
    { name: "mode", label: "Convert from", type: "select", options: [
      { value: "markup", label: "Markup %" },
      { value: "margin", label: "Margin %" },
    ], default: "markup" },
    { name: "valuePct", label: "Value (%)", type: "number" },
  ],
  run(values) {
    if (values.valuePct === null) return { empty: true };
    const r = convertMarkupMargin(values);
    return `Markup: ${r.markupPct.toFixed(2)}%\nMargin: ${r.marginPct.toFixed(2)}%`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
