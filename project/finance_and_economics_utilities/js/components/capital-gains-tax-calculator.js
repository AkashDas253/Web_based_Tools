import { calculateCapitalGainsTax } from "../tools/capital-gains-tax-calculator.js";

const STORAGE_KEY = "tool:capital-gains-tax-calculator:values";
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
  return { gainAmount: "", holdingPeriod: "long", shortTermRatePct: 24, longTermRatePct: 15 };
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
  header.innerHTML = "<h2>Capital Gains Tax Estimator</h2><p>Enter a gain amount and holding period, with editable short- and long-term rates. Optionally load a reference preset for a region.</p>";
  container.appendChild(header);

  const presetRow = document.createElement("div");
  presetRow.className = "row-item";
  presetRow.innerHTML = `
    <select data-region>${REGIONS.map((r) => `<option value="${r.code}">${r.label}</option>`).join("")}</select>
    <button type="button" class="btn secondary">Load preset</button>
    <span class="preview" data-preset-note></span>
  `;
  container.appendChild(presetRow);

  const form = document.createElement("form");
  form.noValidate = true;
  form.style.marginTop = "16px";
  form.innerHTML = `
    <div class="field"><label for="cg-gain">Gain amount</label><input type="number" step="any" id="cg-gain" name="gainAmount"></div>
    <div class="field"><label for="cg-period">Holding period</label>
      <select id="cg-period" name="holdingPeriod">
        <option value="short">Short-term</option>
        <option value="long">Long-term</option>
      </select>
    </div>
    <div class="field"><label for="cg-short">Short-term rate (%)</label><input type="number" step="any" id="cg-short" name="shortTermRatePct"></div>
    <div class="field"><label for="cg-long">Long-term rate (%)</label><input type="number" step="any" id="cg-long" name="longTermRatePct"></div>
  `;
  container.appendChild(form);

  for (const [key, val] of Object.entries(values)) {
    const el = form.elements[key];
    if (el && val !== "" && val !== null && val !== undefined) el.value = val;
  }

  const resultEl = document.createElement("div");
  resultEl.className = "result-block";
  resultEl.setAttribute("aria-live", "polite");
  container.appendChild(resultEl);

  function persist() {
    const v = {};
    for (const el of form.elements) {
      if (!el.name) continue;
      v[el.name] = el.name === "holdingPeriod" ? el.value : (el.value === "" ? "" : Number(el.value));
    }
    app.storage.set(STORAGE_KEY, v);
  }

  function update() {
    const gain = form.elements.gainAmount.value === "" ? null : Number(form.elements.gainAmount.value);
    if (gain === null) {
      resultEl.className = "result-block empty";
      resultEl.textContent = "No input";
      return;
    }
    try {
      const r = calculateCapitalGainsTax({
        gainAmount: gain,
        holdingPeriod: form.elements.holdingPeriod.value,
        shortTermRatePct: Number(form.elements.shortTermRatePct.value),
        longTermRatePct: Number(form.elements.longTermRatePct.value),
      });
      resultEl.className = "result-block";
      resultEl.textContent = `Tax owed: ${fmt(r.taxOwed)} (at ${r.rateUsedPct}%)\nNet gain after tax: ${fmt(r.netGain)}`;
    } catch (err) {
      resultEl.className = "result-block error";
      resultEl.textContent = err.message;
    }
  }

  on(form, "input", () => { persist(); update(); });
  on(form, "submit", (e) => e.preventDefault());

  const regionSelect = presetRow.querySelector("[data-region]");
  const presetNote = presetRow.querySelector("[data-preset-note]");
  on(presetRow.querySelector("button"), "click", async () => {
    const region = regionSelect.value;
    try {
      const res = await fetch(`global_data/capital-gains-rates/${region}-2026.json`);
      if (!res.ok) throw new Error("preset file not found");
      const data = await res.json();
      if (data.shortTermRatePct !== null) form.elements.shortTermRatePct.value = data.shortTermRatePct;
      if (data.longTermRatePct !== null) form.elements.longTermRatePct.value = data.longTermRatePct;
      presetNote.textContent = `${data.note} (as of ${data.asOf})`;
      persist();
      update();
    } catch (err) {
      app.notify("Could not load the preset for this region.", "error");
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
