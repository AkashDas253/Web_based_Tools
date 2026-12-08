import { calculateNetWorth, addSnapshot } from "../tools/net-worth-tracker.js";

const ITEMS_KEY = "tool:net-worth-tracker:items";
const HISTORY_KEY = "tool:net-worth-tracker:history";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function defaultItems() {
  return [
    { name: "Cash & savings", type: "asset", amount: 0 },
    { name: "Credit card balance", type: "liability", amount: 0 },
  ];
}

export function mount(container, app) {
  const listeners = [];
  function on(el, type, handler) {
    el.addEventListener(type, handler);
    listeners.push(() => el.removeEventListener(type, handler));
  }

  let items = app.storage.get(ITEMS_KEY) || defaultItems();
  let history = app.storage.get(HISTORY_KEY) || [];

  const header = document.createElement("div");
  header.className = "tool-header";
  header.innerHTML = "<h2>Net Worth Tracker</h2><p>List assets and liabilities, then save a dated snapshot to track changes over time.</p>";
  container.appendChild(header);

  const summary = document.createElement("div");
  summary.className = "summary-strip";
  container.appendChild(summary);

  const list = document.createElement("div");
  list.className = "row-list";
  container.appendChild(list);

  const addRow = document.createElement("div");
  addRow.className = "row-item";
  addRow.innerHTML = `
    <input type="text" placeholder="Item name" data-new-name>
    <select data-new-type>
      <option value="asset" selected>Asset</option>
      <option value="liability">Liability</option>
    </select>
    <input type="number" step="any" placeholder="Amount" data-new-amount>
    <button type="button" class="btn">Add</button>
  `;
  container.appendChild(addRow);

  const resultEl = document.createElement("div");
  resultEl.className = "result-block";
  resultEl.setAttribute("aria-live", "polite");
  container.appendChild(resultEl);

  const snapshotRow = document.createElement("div");
  snapshotRow.className = "row-item";
  snapshotRow.style.marginTop = "16px";
  snapshotRow.innerHTML = `<button type="button" class="btn secondary">Save snapshot for today</button>`;
  container.appendChild(snapshotRow);

  const historyTable = document.createElement("div");
  container.appendChild(historyTable);

  function persistItems() {
    app.storage.set(ITEMS_KEY, items);
  }
  function persistHistory() {
    app.storage.set(HISTORY_KEY, history);
  }

  function renderItems() {
    list.innerHTML = "";
    items.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "row-item";
      row.innerHTML = `
        <input type="text" value="${item.name}" data-field="name">
        <select data-field="type">
          <option value="asset" ${item.type === "asset" ? "selected" : ""}>Asset</option>
          <option value="liability" ${item.type === "liability" ? "selected" : ""}>Liability</option>
        </select>
        <input type="number" step="any" value="${item.amount}" data-field="amount">
        <button type="button" class="btn danger" data-remove>Remove</button>
      `;
      const nameEl = row.querySelector('[data-field="name"]');
      const typeEl = row.querySelector('[data-field="type"]');
      const amountEl = row.querySelector('[data-field="amount"]');
      const removeBtn = row.querySelector("[data-remove]");

      on(nameEl, "input", () => { items[idx].name = nameEl.value; persistItems(); updateSummary(); });
      on(typeEl, "change", () => { items[idx].type = typeEl.value; persistItems(); updateSummary(); });
      on(amountEl, "input", () => { items[idx].amount = Number(amountEl.value) || 0; persistItems(); updateSummary(); });
      on(removeBtn, "click", () => { items.splice(idx, 1); persistItems(); renderItems(); updateSummary(); });

      list.appendChild(row);
    });
  }

  function renderHistory() {
    if (history.length === 0) {
      historyTable.innerHTML = "<p class=\"preview\">No snapshots saved yet.</p>";
      return;
    }
    const rows = history.map((h) => `<tr><td>${h.date}</td><td>${fmt(h.netWorth)}</td></tr>`).join("");
    historyTable.innerHTML = `<h3>History</h3><table><thead><tr><th>Date</th><th>Net worth</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function updateSummary() {
    try {
      if (items.length === 0) {
        resultEl.className = "result-block empty";
        resultEl.textContent = "No input";
        summary.innerHTML = "";
        return;
      }
      const result = calculateNetWorth(items);
      resultEl.className = "result-block";
      resultEl.textContent = `Net worth: ${fmt(result.netWorth)}`;
      summary.innerHTML = `
        <div class="summary-item"><div class="label">Assets</div><div class="value">${fmt(result.assets)}</div></div>
        <div class="summary-item"><div class="label">Liabilities</div><div class="value">${fmt(result.liabilities)}</div></div>
        <div class="summary-item"><div class="label">Net worth</div><div class="value">${fmt(result.netWorth)}</div></div>
      `;
    } catch (err) {
      resultEl.className = "result-block error";
      resultEl.textContent = err.message;
    }
  }

  const nameInput = addRow.querySelector("[data-new-name]");
  const typeInput = addRow.querySelector("[data-new-type]");
  const amountInput = addRow.querySelector("[data-new-amount]");
  const addBtn = addRow.querySelector("button");

  on(addBtn, "click", () => {
    const name = nameInput.value.trim();
    if (!name) {
      app.notify("Enter an item name.", "error");
      return;
    }
    items.push({ name, type: typeInput.value, amount: Number(amountInput.value) || 0 });
    persistItems();
    nameInput.value = "";
    amountInput.value = "";
    renderItems();
    updateSummary();
  });

  on(snapshotRow.querySelector("button"), "click", () => {
    try {
      const result = calculateNetWorth(items);
      const date = new Date().toISOString().slice(0, 10);
      history = addSnapshot(history.filter((h) => h.date !== date), { date, netWorth: result.netWorth });
      persistHistory();
      renderHistory();
      app.notify("Snapshot saved.");
    } catch (err) {
      app.notify(err.message, "error");
    }
  });

  renderItems();
  updateSummary();
  renderHistory();

  return {
    unmount() {
      listeners.forEach((off) => off());
      listeners.length = 0;
    },
  };
}

export function unmount() {}
