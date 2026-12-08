import { createToolView } from "./tool-view.js";
import { numberToWords } from "../tools/number-to-words-converter.js";

const view = createToolView({
  id: "number-to-words-converter",
  title: "Number-to-Words Converter",
  description: "Spells out a number in words, check-writing style (e.g. for printed checks or invoices).",
  inputs: [
    { name: "number", label: "Number", type: "number" },
  ],
  run(values) {
    if (values.number === null) return { empty: true };
    const words = numberToWords(values.number);
    return words.charAt(0).toUpperCase() + words.slice(1);
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
