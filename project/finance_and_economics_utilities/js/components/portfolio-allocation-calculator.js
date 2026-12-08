import { calculateRebalancing } from "../tools/portfolio-allocation-calculator.js";

const HOLDINGS_KEY = "tool:portfolio-allocation-calculator:holdings";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function defaultHoldings() {
  return [
    { name: "Stocks", currentValue: 7000, targetPct: 60 },
    { name: "Bonds", currentValue: 3000, targetPct: 40 },
  ];
}

export function mount(container, app) {
  const listeners = [];
  function on(el, type, handler) {
    el.addEventListener(type, handler);
    listeners.push(() => el.removeEventListener(type, handler));
  }

  let holdings = app.storage.get(HOLDINGS_KEY) || defaultHoldings();

  const header = document.createElement("div");
  header.className = "tool-header";
  header.innerHTML = "<h2>Portfolio Allocation / Rebalancing Calculator</h2><p>List your holdings with current values and target percentages (must total 100%) to see what to buy or sell.</p>";
  container.appendChild(header);

  const list = document.createElement("div");
  list.className = "row-list";
  container.appendChild(list);

  const addRow = document.createElement("div");
  addRow.className = "row-item";
  addRow.innerHTML = `
    <input type="text" placeholder="Holding name" data-new-name>
    <input type="number" step="any" placeholder="Current value" data-new-value>
    <input type="number" step="any" placeholder="Target %" data-new-target>
    <button type="button" class="btn">Add</button>
  `;
  container.appendChild(addRow);

  const resultEl = document.createElement("div");
  resultEl.className = "result-block";
  resultEl.setAttribute("aria-live", "polite");
  container.appendChild(resultEl);

  const tableWrap = document.createElement("div");
  tableWrap.style.marginTop = "16px";
  container.appendChild(tableWrap);

  function persist() {
    app.storage.set(HOLDINGS_KEY, holdings);
  }

  function renderList() {
    list.innerHTML = "";
    holdings.forEach((h, idx) => {
      const row = document.createElement("div");
      row.className = "row-item";
      row.innerHTML = `
        <input type="text" value="${h.name}" data-field="name">
        <input type="number" step="any" value="${h.currentValue}" data-field="currentValue">
        <input type="number" step="any" value="${h.targetPct}" data-field="targetPct">
        <button type="button" class="btn danger" data-remove>Remove</button>
      `;
      const nameEl = row.querySelector('[data-field="name"]');
      const valueEl = row.querySelector('[data-field="currentValue"]');
      const targetEl = row.querySelector('[data-field="targetPct"]');
      on(nameEl, "input", () => { holdings[idx].name = nameEl.value; persist(); update(); });
      on(valueEl, "input", () => { holdings[idx].currentValue = Number(valueEl.value) || 0; persist(); update(); });
      on(targetEl, "input", () => { holdings[idx].targetPct = Number(targetEl.value) || 0; persist(); update(); });
      on(row.querySelector("[data-remove]"), "click", () => { holdings.splice(idx, 1); persist(); renderList(); update(); });
      list.appendChild(row);
    });
  }

  function update() {
    try {
      if (holdings.length === 0) {
        resultEl.className = "result-block empty";
        resultEl.textContent = "No input";
        tableWrap.innerHTML = "";
        return;
      }
      const result = calculateRebalancing(holdings);
      resultEl.className = "result-block";
      resultEl.textContent = `Total portfolio value: ${fmt(result.totalValue)}`;
      const rows = result.rows
        .map((r) => `<tr><td>${r.name}</td><td>${r.currentPct.toFixed(1)}%</td><td>${r.targetPct}%</td><td>${fmt(r.adjustment)}</td></tr>`)
        .join("");
      tableWrap.innerHTML = `<table><thead><tr><th>Holding</th><th>Current %</th><th>Target %</th><th>Buy (+) / Sell (−)</th></tr></thead><tbody>${rows}</tbody></table>`;
    } catch (err) {
      resultEl.className = "result-block error";
      resultEl.textContent = err.message;
      tableWrap.innerHTML = "";
    }
  }

  const nameInput = addRow.querySelector("[data-new-name]");
  const valueInput = addRow.querySelector("[data-new-value]");
  const targetInput = addRow.querySelector("[data-new-target]");
  const addBtn = addRow.querySelector("button");

  on(addBtn, "click", () => {
    const name = nameInput.value.trim();
    if (!name) {
      app.notify("Enter a holding name.", "error");
      return;
    }
    holdings.push({ name, currentValue: Number(valueInput.value) || 0, targetPct: Number(targetInput.value) || 0 });
    persist();
    nameInput.value = "";
    valueInput.value = "";
    targetInput.value = "";
    renderList();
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
