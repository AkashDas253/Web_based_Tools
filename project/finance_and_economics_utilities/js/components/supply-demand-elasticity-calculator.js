import { createToolView } from "./tool-view.js";
import { calculatePriceElasticity } from "../tools/supply-demand-elasticity-calculator.js";

const view = createToolView({
  id: "supply-demand-elasticity-calculator",
  title: "Supply/Demand Elasticity Calculator",
  description: "Price elasticity of demand using the midpoint method, from an initial and new price/quantity pair.",
  inputs: [
    { name: "initialPrice", label: "Initial price", type: "number" },
    { name: "newPrice", label: "New price", type: "number" },
    { name: "initialQuantity", label: "Initial quantity", type: "number" },
    { name: "newQuantity", label: "New quantity", type: "number" },
  ],
  run(values) {
    if (values.initialPrice === null || values.newPrice === null || values.initialQuantity === null || values.newQuantity === null) {
      return { empty: true };
    }
    const r = calculatePriceElasticity(values);
    return `Elasticity: ${r.elasticity.toFixed(3)}\nClassification: ${r.classification}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
