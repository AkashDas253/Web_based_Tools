import { searchGlossary } from "../tools/financial-ratio-glossary.js";

const STORAGE_KEY = "tool:financial-ratio-glossary:query";

export function mount(container, app) {
  const listeners = [];
  function on(el, type, handler) {
    el.addEventListener(type, handler);
    listeners.push(() => el.removeEventListener(type, handler));
  }

  const storedQuery = app.storage.get(STORAGE_KEY) || "";

  const header = document.createElement("div");
  header.className = "tool-header";
  header.innerHTML = "<h2>Financial Ratio Glossary</h2><p>A quick reference for common financial ratios. Search by name or keyword.</p>";
  container.appendChild(header);

  const searchField = document.createElement("div");
  searchField.className = "field";
  searchField.innerHTML = `<label for="frg-search">Search</label><input type="text" id="frg-search" placeholder="e.g. liquidity, margin, yield">`;
  container.appendChild(searchField);
  const searchInput = searchField.querySelector("input");
  searchInput.value = storedQuery;

  const list = document.createElement("div");
  container.appendChild(list);

  function render() {
    const query = searchInput.value;
    const results = searchGlossary(query);
    if (results.length === 0) {
      list.innerHTML = '<p class="preview">No matching ratios.</p>';
      return;
    }
    list.innerHTML = results
      .map(
        (r) => `
        <div class="card" style="margin-bottom:8px;">
          <h3>${r.term}</h3>
          <p><strong>Formula:</strong> ${r.formula}</p>
          <p>${r.description}</p>
        </div>`
      )
      .join("");
  }

  on(searchInput, "input", () => {
    app.storage.set(STORAGE_KEY, searchInput.value);
    render();
  });

  render();

  return {
    unmount() {
      listeners.forEach((off) => off());
      listeners.length = 0;
    },
  };
}

export function unmount() {}
