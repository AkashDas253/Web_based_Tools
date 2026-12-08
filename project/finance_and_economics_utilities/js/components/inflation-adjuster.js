import { adjustForInflation } from "../tools/inflation-adjuster.js";

const STORAGE_KEY = "tool:inflation-adjuster:values";
const REGIONS = [
  { code: "us", label: "United States" },
  { code: "in", label: "India" },
  { code: "cn", label: "China" },
  { code: "jp", label: "Japan" },
  { code: "kr", label: "South Korea" },
  { code: "uk", label: "United Kingdom" },
  { code: "de", label: "Germany" },
  { code: "fr", label: "France" },
];

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function defaultValues() {
  return { amount: "", startYear: 2015, endYear: 2026, startIndex: 100, endIndex: 100 };
}

export function mount(container, app) {
  const listeners = [];
  function on(el, type, handler) {
    el.addEventListener(type, handler);
    listeners.push(() => el.removeEventListener(type, handler));
  }

  const values = Object.assign(defaultValues(), app.storage.get(STORAGE_KEY) || {});

  const header = document.createElement("div");
  header.className = "tool-header";
  header.innerHTML = "<h2>Inflation Adjuster</h2><p>Enter a start and end CPI index value directly, or load an illustrative index series for a region and pick two years.</p>";
  container.appendChild(header);

  const presetRow = document.createElement("div");
  presetRow.className = "row-item";
  presetRow.innerHTML = `
    <select data-region>${REGIONS.map((r) => `<option value="${r.code}">${r.label}</option>`).join("")}</select>
    <input type="number" placeholder="Start year" data-start-year style="max-width:120px">
    <input type="number" placeholder="End year" data-end-year style="max-width:120px">
    <button type="button" class="btn secondary">Load index for years</button>
    <span class="preview" data-preset-note></span>
  `;
  container.appendChild(presetRow);
  presetRow.querySelector("[data-start-year]").value = values.startYear;
  presetRow.querySelector("[data-end-year]").value = values.endYear;

  const form = document.createElement("form");
  form.noValidate = true;
  form.style.marginTop = "16px";
  form.innerHTML = `
    <div class="field"><label for="ia-amount">Amount</label><input type="number" step="any" id="ia-amount" name="amount"></div>
    <div class="field"><label for="ia-start">Start CPI index</label><input type="number" step="any" id="ia-start" name="startIndex"></div>
    <div class="field"><label for="ia-end">End CPI index</label><input type="number" step="any" id="ia-end" name="endIndex"></div>
  `;
  container.appendChild(form);
  form.elements.amount.value = values.amount;
  form.elements.startIndex.value = values.startIndex;
  form.elements.endIndex.value = values.endIndex;

  const resultEl = document.createElement("div");
  resultEl.className = "result-block";
  resultEl.setAttribute("aria-live", "polite");
  container.appendChild(resultEl);

  function persist() {
    app.storage.set(STORAGE_KEY, {
      amount: form.elements.amount.value === "" ? "" : Number(form.elements.amount.value),
      startIndex: Number(form.elements.startIndex.value) || 0,
      endIndex: Number(form.elements.endIndex.value) || 0,
      startYear: Number(presetRow.querySelector("[data-start-year]").value) || values.startYear,
      endYear: Number(presetRow.querySelector("[data-end-year]").value) || values.endYear,
    });
  }

  function update() {
    const amount = form.elements.amount.value === "" ? null : Number(form.elements.amount.value);
    if (amount === null) {
      resultEl.className = "result-block empty";
      resultEl.textContent = "No input";
      return;
    }
    try {
      const r = adjustForInflation({
        amount,
        startIndex: Number(form.elements.startIndex.value),
        endIndex: Number(form.elements.endIndex.value),
      });
      resultEl.className = "result-block";
      resultEl.textContent = `Adjusted amount: ${fmt(r.adjustedAmount)}\nCumulative change: ${r.cumulativeInflationPct.toFixed(2)}%`;
    } catch (err) {
      resultEl.className = "result-block error";
      resultEl.textContent = err.message;
    }
  }

  on(form, "input", () => { persist(); update(); });
  on(form, "submit", (e) => e.preventDefault());

  const regionSelect = presetRow.querySelector("[data-region]");
  const startYearInput = presetRow.querySelector("[data-start-year]");
  const endYearInput = presetRow.querySelector("[data-end-year]");
  const presetNote = presetRow.querySelector("[data-preset-note]");

  on(presetRow.querySelector("button"), "click", async () => {
    const region = regionSelect.value;
    try {
      const res = await fetch(`global_data/cpi-index/${region}.json`);
      if (!res.ok) throw new Error("index file not found");
      const data = await res.json();
      const startVal = data.index[startYearInput.value];
      const endVal = data.index[endYearInput.value];
      if (startVal === undefined || endVal === undefined) {
        throw new Error(`index only covers ${data.baseYear}\u2013${Object.keys(data.index).slice(-1)[0]}`);
      }
      form.elements.startIndex.value = startVal;
      form.elements.endIndex.value = endVal;
      presetNote.textContent = `${data.note} (as of ${data.asOf})`;
      persist();
      update();
    } catch (err) {
      app.notify(`Could not load the index: ${err.message}`, "error");
    }
  });

  update();

  return {
    unmount() {
      listeners.forEach((off) => off());
      listeners.length = 0;
    },
  };
}

export function unmount() {}
