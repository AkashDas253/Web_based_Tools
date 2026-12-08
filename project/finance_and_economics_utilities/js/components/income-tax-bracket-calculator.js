import { calculateBracketTax } from "../tools/income-tax-bracket-calculator.js";

const BRACKETS_KEY = "tool:income-tax-bracket-calculator:brackets";
const INCOME_KEY = "tool:income-tax-bracket-calculator:income";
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

function defaultBrackets() {
  return [
    { upTo: 10000, rate: 10 },
    { upTo: null, rate: 20 },
  ];
}

export function mount(container, app) {
  const listeners = [];
  function on(el, type, handler) {
    el.addEventListener(type, handler);
    listeners.push(() => el.removeEventListener(type, handler));
  }

  let brackets = app.storage.get(BRACKETS_KEY) || defaultBrackets();
  let income = app.storage.get(INCOME_KEY);
  if (income === null || income === undefined) income = "";

  const header = document.createElement("div");
  header.className = "tool-header";
  header.innerHTML = "<h2>Income Tax Bracket Calculator</h2><p>Edit the bracket table directly, or load a reference preset for a region and adjust it. The final bracket always applies to all income above the last threshold.</p>";
  container.appendChild(header);

  const presetRow = document.createElement("div");
  presetRow.className = "row-item";
  presetRow.innerHTML = `
    <select data-region>${REGIONS.map((r) => `<option value="${r.code}">${r.label}</option>`).join("")}</select>
    <button type="button" class="btn secondary">Load preset</button>
    <span class="preview" data-preset-note></span>
  `;
  container.appendChild(presetRow);

  const incomeField = document.createElement("div");
  incomeField.className = "field";
  incomeField.style.marginTop = "16px";
  incomeField.innerHTML = `<label for="itbc-income">Taxable income</label><input type="number" step="any" id="itbc-income" value="${income}">`;
  container.appendChild(incomeField);
  const incomeInput = incomeField.querySelector("input");

  const list = document.createElement("div");
  list.className = "row-list";
  list.style.marginTop = "16px";
  container.appendChild(list);

  const addRow = document.createElement("div");
  addRow.className = "row-item";
  addRow.innerHTML = `
    <input type="number" step="any" placeholder="Up to (blank = top bracket)" data-new-upto>
    <input type="number" step="any" placeholder="Rate %" data-new-rate>
    <button type="button" class="btn">Add bracket</button>
  `;
  container.appendChild(addRow);

  const resultEl = document.createElement("div");
  resultEl.className = "result-block";
  resultEl.setAttribute("aria-live", "polite");
  container.appendChild(resultEl);

  function persist() {
    app.storage.set(BRACKETS_KEY, brackets);
    app.storage.set(INCOME_KEY, incomeInput.value === "" ? null : Number(incomeInput.value));
  }

  function renderList() {
    list.innerHTML = "";
    brackets.forEach((b, idx) => {
      const row = document.createElement("div");
      row.className = "row-item";
      row.innerHTML = `
        <input type="number" step="any" value="${b.upTo === null ? "" : b.upTo}" placeholder="blank = top bracket" data-field="upTo">
        <input type="number" step="any" value="${b.rate}" data-field="rate">
        <button type="button" class="btn danger" data-remove>Remove</button>
      `;
      const upToEl = row.querySelector('[data-field="upTo"]');
      const rateEl = row.querySelector('[data-field="rate"]');
      on(upToEl, "input", () => {
        brackets[idx].upTo = upToEl.value === "" ? null : Number(upToEl.value);
        persist();
        update();
      });
      on(rateEl, "input", () => {
        brackets[idx].rate = Number(rateEl.value) || 0;
        persist();
        update();
      });
      on(row.querySelector("[data-remove]"), "click", () => {
        brackets.splice(idx, 1);
        persist();
        renderList();
        update();
      });
      list.appendChild(row);
    });
  }

  function update() {
    const incomeVal = incomeInput.value === "" ? null : Number(incomeInput.value);
    if (incomeVal === null || brackets.length === 0) {
      resultEl.className = "result-block empty";
      resultEl.textContent = "No input";
      return;
    }
    try {
      const sorted = [...brackets].sort((a, b) => (a.upTo === null ? Infinity : a.upTo) - (b.upTo === null ? Infinity : b.upTo));
      const r = calculateBracketTax({ income: incomeVal, brackets: sorted });
      resultEl.className = "result-block";
      resultEl.textContent = `Tax owed: ${fmt(r.taxOwed)}\nEffective rate: ${r.effectiveRatePct.toFixed(2)}%\nMarginal rate: ${r.marginalRatePct}%`;
    } catch (err) {
      resultEl.className = "result-block error";
      resultEl.textContent = err.message;
    }
  }

  on(incomeInput, "input", () => { persist(); update(); });

  const newUpTo = addRow.querySelector("[data-new-upto]");
  const newRate = addRow.querySelector("[data-new-rate]");
  on(addRow.querySelector("button"), "click", () => {
    const rate = newRate.value === "" ? null : Number(newRate.value);
    if (rate === null) {
      app.notify("Enter a rate for the new bracket.", "error");
      return;
    }
    brackets.push({ upTo: newUpTo.value === "" ? null : Number(newUpTo.value), rate });
    persist();
    newUpTo.value = "";
    newRate.value = "";
    renderList();
    update();
  });

  const regionSelect = presetRow.querySelector("[data-region]");
  const presetNote = presetRow.querySelector("[data-preset-note]");
  on(presetRow.querySelector("button"), "click", async () => {
    const region = regionSelect.value;
    try {
      const res = await fetch(`global_data/tax-brackets/${region}-2026.json`);
      if (!res.ok) throw new Error("preset file not found");
      const data = await res.json();
      brackets = data.brackets.map((b) => ({ upTo: b.upTo, rate: b.rate }));
      presetNote.textContent = `${data.source} (currency: ${data.currency}, as of ${data.asOf})`;
      persist();
      renderList();
      update();
    } catch (err) {
      app.notify("Could not load the preset for this region.", "error");
    }
  });

  renderList();
  update();

  return {
    unmount() {
      listeners.forEach((off) => off());
      listeners.length = 0;
    },
  };
}

export function unmount() {}
