import { compareDebtPayoffStrategies } from "../tools/debt-payoff-planner.js";

const DEBTS_KEY = "tool:debt-payoff-planner:debts";
const EXTRA_KEY = "tool:debt-payoff-planner:extra";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function defaultDebts() {
  return [
    { name: "Credit Card", balance: 3000, apr: 22, minPayment: 75 },
    { name: "Car Loan", balance: 8000, apr: 6, minPayment: 200 },
  ];
}

export function mount(container, app) {
  const listeners = [];
  function on(el, type, handler) {
    el.addEventListener(type, handler);
    listeners.push(() => el.removeEventListener(type, handler));
  }

  let debts = app.storage.get(DEBTS_KEY) || defaultDebts();
  let extraPayment = app.storage.get(EXTRA_KEY);
  if (extraPayment === null || extraPayment === undefined) extraPayment = 0;

  const header = document.createElement("div");
  header.className = "tool-header";
  header.innerHTML = "<h2>Debt Payoff Planner</h2><p>List your debts and an optional extra monthly payment to compare the avalanche (highest APR first) and snowball (smallest balance first) strategies.</p>";
  container.appendChild(header);

  const list = document.createElement("div");
  list.className = "row-list";
  container.appendChild(list);

  const addRow = document.createElement("div");
  addRow.className = "row-item";
  addRow.innerHTML = `
    <input type="text" placeholder="Debt name" data-new-name>
    <input type="number" step="any" placeholder="Balance" data-new-balance>
    <input type="number" step="any" placeholder="APR %" data-new-apr>
    <input type="number" step="any" placeholder="Min payment" data-new-min>
    <button type="button" class="btn">Add</button>
  `;
  container.appendChild(addRow);

  const extraField = document.createElement("div");
  extraField.className = "field";
  extraField.style.marginTop = "16px";
  extraField.innerHTML = `<label for="extra-payment">Extra monthly payment (applied to strategy order)</label><input type="number" step="any" id="extra-payment">`;
  container.appendChild(extraField);
  const extraInput = extraField.querySelector("input");
  extraInput.value = extraPayment;

  const resultEl = document.createElement("div");
  resultEl.className = "result-block";
  resultEl.setAttribute("aria-live", "polite");
  container.appendChild(resultEl);

  function persist() {
    app.storage.set(DEBTS_KEY, debts);
    app.storage.set(EXTRA_KEY, Number(extraInput.value) || 0);
  }

  function renderList() {
    list.innerHTML = "";
    debts.forEach((d, idx) => {
      const row = document.createElement("div");
      row.className = "row-item";
      row.innerHTML = `
        <input type="text" value="${d.name}" data-field="name">
        <input type="number" step="any" value="${d.balance}" data-field="balance">
        <input type="number" step="any" value="${d.apr}" data-field="apr">
        <input type="number" step="any" value="${d.minPayment}" data-field="minPayment">
        <button type="button" class="btn danger" data-remove>Remove</button>
      `;
      const fields = ["name", "balance", "apr", "minPayment"];
      for (const f of fields) {
        const el = row.querySelector(`[data-field="${f}"]`);
        on(el, "input", () => {
          debts[idx][f] = f === "name" ? el.value : Number(el.value) || 0;
          persist();
          update();
        });
      }
      on(row.querySelector("[data-remove]"), "click", () => {
        debts.splice(idx, 1);
        persist();
        renderList();
        update();
      });
      list.appendChild(row);
    });
  }

  function update() {
    try {
      if (debts.length === 0) {
        resultEl.className = "result-block empty";
        resultEl.textContent = "No input";
        return;
      }
      const extra = Number(extraInput.value) || 0;
      const result = compareDebtPayoffStrategies({ debts, extraPayment: extra });
      resultEl.className = "result-block";
      resultEl.textContent =
        `Avalanche (highest APR first): ${result.avalanche.months} months, ${fmt(result.avalanche.totalInterest)} total interest\n` +
        `Snowball (smallest balance first): ${result.snowball.months} months, ${fmt(result.snowball.totalInterest)} total interest`;
    } catch (err) {
      resultEl.className = "result-block error";
      resultEl.textContent = err.message;
    }
  }

  const nameInput = addRow.querySelector("[data-new-name]");
  const balanceInput = addRow.querySelector("[data-new-balance]");
  const aprInput = addRow.querySelector("[data-new-apr]");
  const minInput = addRow.querySelector("[data-new-min]");
  const addBtn = addRow.querySelector("button");

  on(addBtn, "click", () => {
    const name = nameInput.value.trim();
    if (!name) {
      app.notify("Enter a debt name.", "error");
      return;
    }
    debts.push({
      name,
      balance: Number(balanceInput.value) || 0,
      apr: Number(aprInput.value) || 0,
      minPayment: Number(minInput.value) || 0,
    });
    persist();
    nameInput.value = "";
    balanceInput.value = "";
    aprInput.value = "";
    minInput.value = "";
    renderList();
    update();
  });

  on(extraInput, "input", () => {
    persist();
    update();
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
