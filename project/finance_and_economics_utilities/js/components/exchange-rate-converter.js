import { convertCurrency } from "../tools/exchange-rate-converter.js";

const STORAGE_KEY = "tool:exchange-rate-converter:values";
const CURRENCIES = ["usd", "gbp", "inr", "cny", "jpy", "krw", "eur"];

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

function defaultValues() {
  return { amount: "", fromCurrency: "usd", toCurrency: "eur", rate: "" };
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
  header.innerHTML = "<h2>Exchange Rate Converter</h2><p>Enter a rate manually, or load a static snapshot as a starting point. The snapshot is not live — verify current rates before relying on it.</p>";
  container.appendChild(header);

  const presetRow = document.createElement("div");
  presetRow.className = "row-item";
  presetRow.innerHTML = `
    <select data-from>${CURRENCIES.map((c) => `<option value="${c}">${c.toUpperCase()}</option>`).join("")}</select>
    <span>to</span>
    <select data-to>${CURRENCIES.map((c) => `<option value="${c}">${c.toUpperCase()}</option>`).join("")}</select>
    <button type="button" class="btn secondary">Load snapshot rate</button>
  `;
  container.appendChild(presetRow);
  presetRow.querySelector("[data-from]").value = values.fromCurrency;
  presetRow.querySelector("[data-to]").value = values.toCurrency;

  const presetNote = document.createElement("p");
  presetNote.className = "preview";
  container.appendChild(presetNote);

  const form = document.createElement("form");
  form.noValidate = true;
  form.style.marginTop = "16px";
  form.innerHTML = `
    <div class="field"><label for="ex-amount">Amount</label><input type="number" step="any" id="ex-amount" name="amount"></div>
    <div class="field"><label for="ex-rate">Exchange rate (1 "from" unit = this many "to" units)</label><input type="number" step="any" id="ex-rate" name="rate"></div>
  `;
  container.appendChild(form);
  form.elements.amount.value = values.amount;
  form.elements.rate.value = values.rate;

  const resultEl = document.createElement("div");
  resultEl.className = "result-block";
  resultEl.setAttribute("aria-live", "polite");
  container.appendChild(resultEl);

  const apiSection = document.createElement("details");
  apiSection.style.marginTop = "16px";
  apiSection.innerHTML = `
    <summary>Live rate lookup (not yet available)</summary>
    <div class="field" style="margin-top:8px;">
      <label for="ex-api-key">API key (reserved for a future update)</label>
      <input type="text" id="ex-api-key" placeholder="Not used yet">
    </div>
    <p class="preview">This is reserved for a future batch: entering a key here will not fetch a live rate yet. Use the snapshot or manual entry above in the meantime.</p>
  `;
  container.appendChild(apiSection);

  function persist() {
    app.storage.set(STORAGE_KEY, {
      amount: form.elements.amount.value === "" ? "" : Number(form.elements.amount.value),
      rate: form.elements.rate.value === "" ? "" : Number(form.elements.rate.value),
      fromCurrency: presetRow.querySelector("[data-from]").value,
      toCurrency: presetRow.querySelector("[data-to]").value,
    });
  }

  function update() {
    const amount = form.elements.amount.value === "" ? null : Number(form.elements.amount.value);
    const rate = form.elements.rate.value === "" ? null : Number(form.elements.rate.value);
    if (amount === null || rate === null) {
      resultEl.className = "result-block empty";
      resultEl.textContent = "No input";
      return;
    }
    try {
      const r = convertCurrency({ amount, rate });
      resultEl.className = "result-block";
      resultEl.textContent = `Converted amount: ${fmt(r.convertedAmount)}`;
    } catch (err) {
      resultEl.className = "result-block error";
      resultEl.textContent = err.message;
    }
  }

  on(form, "input", () => { persist(); update(); });
  on(form, "submit", (e) => e.preventDefault());

  on(presetRow.querySelector("button"), "click", async () => {
    try {
      const res = await fetch("global_data/exchange-rates/snapshot.json");
      if (!res.ok) throw new Error("snapshot file not found");
      const data = await res.json();
      const from = presetRow.querySelector("[data-from]").value;
      const to = presetRow.querySelector("[data-to]").value;
      const fromPerUsd = data.ratesPerUsd[from];
      const toPerUsd = data.ratesPerUsd[to];
      if (fromPerUsd === undefined || toPerUsd === undefined) throw new Error("currency not in snapshot");
      form.elements.rate.value = (toPerUsd / fromPerUsd).toFixed(6);
      presetNote.textContent = `${data.note} (as of ${data.asOf})`;
      persist();
      update();
    } catch (err) {
      app.notify(`Could not load the snapshot: ${err.message}`, "error");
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
