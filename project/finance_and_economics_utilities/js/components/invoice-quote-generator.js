import { calculateInvoiceTotal } from "../tools/invoice-quote-generator.js";

const STORAGE_KEY = "tool:invoice-quote-generator:state";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function defaultState() {
  return {
    fromName: "",
    toName: "",
    invoiceNumber: "",
    date: new Date().toISOString().slice(0, 10),
    taxRatePct: 0,
    notes: "",
    lineItems: [{ description: "Service", quantity: 1, unitPrice: 0 }],
  };
}

export function mount(container, app) {
  const listeners = [];
  function on(el, type, handler) {
    el.addEventListener(type, handler);
    listeners.push(() => el.removeEventListener(type, handler));
  }

  const state = Object.assign(defaultState(), app.storage.get(STORAGE_KEY) || {});

  const header = document.createElement("div");
  header.className = "tool-header";
  header.innerHTML = "<h2>Invoice/Quote Generator</h2><p>Fill in the details and line items below, then use Print to save as PDF. Everything stays local — nothing is sent anywhere.</p>";
  container.appendChild(header);

  const metaForm = document.createElement("form");
  metaForm.noValidate = true;
  metaForm.innerHTML = `
    <div class="field"><label for="iq-from">From</label><input type="text" id="iq-from" name="fromName"></div>
    <div class="field"><label for="iq-to">To</label><input type="text" id="iq-to" name="toName"></div>
    <div class="field"><label for="iq-number">Invoice/quote number</label><input type="text" id="iq-number" name="invoiceNumber"></div>
    <div class="field"><label for="iq-date">Date</label><input type="date" id="iq-date" name="date"></div>
    <div class="field"><label for="iq-tax">Tax rate (%)</label><input type="number" step="any" id="iq-tax" name="taxRatePct"></div>
    <div class="field"><label for="iq-notes">Notes</label><textarea id="iq-notes" name="notes"></textarea></div>
  `;
  container.appendChild(metaForm);
  for (const key of ["fromName", "toName", "invoiceNumber", "date", "taxRatePct", "notes"]) {
    if (metaForm.elements[key]) metaForm.elements[key].value = state[key];
  }

  const list = document.createElement("div");
  list.className = "row-list";
  list.style.marginTop = "16px";
  container.appendChild(list);

  const addRow = document.createElement("div");
  addRow.className = "row-item";
  addRow.innerHTML = `
    <input type="text" placeholder="Description" data-new-desc>
    <input type="number" step="any" placeholder="Qty" data-new-qty>
    <input type="number" step="any" placeholder="Unit price" data-new-price>
    <button type="button" class="btn">Add line</button>
  `;
  container.appendChild(addRow);

  const resultEl = document.createElement("div");
  resultEl.className = "result-block";
  resultEl.setAttribute("aria-live", "polite");
  container.appendChild(resultEl);

  const printBtn = document.createElement("button");
  printBtn.type = "button";
  printBtn.className = "btn secondary";
  printBtn.textContent = "Print / Save as PDF";
  printBtn.style.marginTop = "12px";
  container.appendChild(printBtn);

  function persist() {
    app.storage.set(STORAGE_KEY, state);
  }

  function renderList() {
    list.innerHTML = "";
    state.lineItems.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "row-item";
      row.innerHTML = `
        <input type="text" value="${item.description}" data-field="description">
        <input type="number" step="any" value="${item.quantity}" data-field="quantity">
        <input type="number" step="any" value="${item.unitPrice}" data-field="unitPrice">
        <button type="button" class="btn danger" data-remove>Remove</button>
      `;
      const descEl = row.querySelector('[data-field="description"]');
      const qtyEl = row.querySelector('[data-field="quantity"]');
      const priceEl = row.querySelector('[data-field="unitPrice"]');
      on(descEl, "input", () => { item.description = descEl.value; persist(); update(); });
      on(qtyEl, "input", () => { item.quantity = Number(qtyEl.value) || 0; persist(); update(); });
      on(priceEl, "input", () => { item.unitPrice = Number(priceEl.value) || 0; persist(); update(); });
      on(row.querySelector("[data-remove]"), "click", () => { state.lineItems.splice(idx, 1); persist(); renderList(); update(); });
      list.appendChild(row);
    });
  }

  function update() {
    try {
      if (state.lineItems.length === 0) {
        resultEl.className = "result-block empty";
        resultEl.textContent = "No input";
        return;
      }
      const r = calculateInvoiceTotal(state.lineItems, state.taxRatePct);
      resultEl.className = "result-block";
      resultEl.textContent = `Subtotal: ${fmt(r.subtotal)}\nTax: ${fmt(r.taxAmount)}\nTotal: ${fmt(r.total)}`;
    } catch (err) {
      resultEl.className = "result-block error";
      resultEl.textContent = err.message;
    }
  }

  on(metaForm, "input", () => {
    for (const key of ["fromName", "toName", "invoiceNumber", "date", "notes"]) {
      state[key] = metaForm.elements[key].value;
    }
    state.taxRatePct = Number(metaForm.elements.taxRatePct.value) || 0;
    persist();
    update();
  });
  on(metaForm, "submit", (e) => e.preventDefault());

  const newDesc = addRow.querySelector("[data-new-desc]");
  const newQty = addRow.querySelector("[data-new-qty]");
  const newPrice = addRow.querySelector("[data-new-price]");
  on(addRow.querySelector("button"), "click", () => {
    const description = newDesc.value.trim();
    if (!description) {
      app.notify("Enter a line item description.", "error");
      return;
    }
    state.lineItems.push({ description, quantity: Number(newQty.value) || 1, unitPrice: Number(newPrice.value) || 0 });
    persist();
    newDesc.value = "";
    newQty.value = "";
    newPrice.value = "";
    renderList();
    update();
  });

  on(printBtn, "click", () => {
    window.print();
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
