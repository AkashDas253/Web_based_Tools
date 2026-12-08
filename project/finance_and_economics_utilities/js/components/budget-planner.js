import { calculateBudget } from "../tools/budget-planner.js";

const STORAGE_KEY = "tool:budget-planner:categories";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function defaultCategories() {
  return [
    { name: "Salary", type: "income", amount: 0 },
    { name: "Rent", type: "expense", amount: 0 },
  ];
}

export function mount(container, app) {
  const listeners = [];
  function on(el, type, handler) {
    el.addEventListener(type, handler);
    listeners.push(() => el.removeEventListener(type, handler));
  }

  let categories = app.storage.get(STORAGE_KEY) || defaultCategories();

  const header = document.createElement("div");
  header.className = "tool-header";
  header.innerHTML = "<h2>Budget Planner</h2><p>Add income and expense categories to see your monthly balance. Saved automatically.</p>";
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
    <input type="text" placeholder="Category name" data-new-name>
    <select data-new-type>
      <option value="income">Income</option>
      <option value="expense" selected>Expense</option>
    </select>
    <input type="number" step="any" placeholder="Amount" data-new-amount>
    <button type="button" class="btn">Add</button>
  `;
  container.appendChild(addRow);

  const resultEl = document.createElement("div");
  resultEl.className = "result-block";
  resultEl.setAttribute("aria-live", "polite");
  container.appendChild(resultEl);

  function persist() {
    app.storage.set(STORAGE_KEY, categories);
  }

  function render() {
    list.innerHTML = "";
    categories.forEach((cat, idx) => {
      const row = document.createElement("div");
      row.className = "row-item";
      row.innerHTML = `
        <input type="text" value="${cat.name}" data-field="name">
        <select data-field="type">
          <option value="income" ${cat.type === "income" ? "selected" : ""}>Income</option>
          <option value="expense" ${cat.type === "expense" ? "selected" : ""}>Expense</option>
        </select>
        <input type="number" step="any" value="${cat.amount}" data-field="amount">
        <button type="button" class="btn danger" data-remove>Remove</button>
      `;
      const nameEl = row.querySelector('[data-field="name"]');
      const typeEl = row.querySelector('[data-field="type"]');
      const amountEl = row.querySelector('[data-field="amount"]');
      const removeBtn = row.querySelector("[data-remove]");

      on(nameEl, "input", () => { categories[idx].name = nameEl.value; persist(); update(); });
      on(typeEl, "change", () => { categories[idx].type = typeEl.value; persist(); update(); });
      on(amountEl, "input", () => { categories[idx].amount = Number(amountEl.value) || 0; persist(); update(); });
      on(removeBtn, "click", () => { categories.splice(idx, 1); persist(); render(); update(); });

      list.appendChild(row);
    });
  }

  function update() {
    try {
      if (categories.length === 0) {
        resultEl.className = "result-block empty";
        resultEl.textContent = "No input";
        summary.innerHTML = "";
        return;
      }
      const result = calculateBudget(categories);
      resultEl.className = "result-block";
      resultEl.textContent = `Balance: ${fmt(result.balance)}`;
      summary.innerHTML = `
        <div class="summary-item"><div class="label">Income</div><div class="value">${fmt(result.income)}</div></div>
        <div class="summary-item"><div class="label">Expenses</div><div class="value">${fmt(result.expenses)}</div></div>
        <div class="summary-item"><div class="label">Balance</div><div class="value">${fmt(result.balance)}</div></div>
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
      app.notify("Enter a category name.", "error");
      return;
    }
    categories.push({ name, type: typeInput.value, amount: Number(amountInput.value) || 0 });
    persist();
    nameInput.value = "";
    amountInput.value = "";
    render();
    update();
  });

  render();
  update();

  return {
    unmount() {
      listeners.forEach((off) => off());
      listeners.length = 0;
    },
  };
}

export function unmount() {}
