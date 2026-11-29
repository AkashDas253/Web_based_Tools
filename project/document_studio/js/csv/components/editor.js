import { parseCsv, serializeRows } from '../tools/parse.js';
import { validateCsv } from '../tools/validate.js';

export function createCsvEditor() {
  let container = null;
  let app = null;
  let listeners = [];
  let headers = [];
  let rows = []; // array of arrays, data rows only (no header)
  let statusEl = null;
  let gridEl = null;

  function addListener(el, evt, fn) {
    el.addEventListener(evt, fn);
    listeners.push(() => el.removeEventListener(evt, fn));
  }

  function currentCsvText() {
    return serializeRows([headers, ...rows]);
  }

  function persist() {
    app.state.set('csv-editor', { text: currentCsvText() });
  }

  function setStatus() {
    const text = currentCsvText();
    if (text.trim() === '' || headers.length === 0) {
      statusEl.textContent = 'No input';
      statusEl.classList.remove('error');
      return;
    }
    const result = validateCsv(text);
    statusEl.textContent = result.message;
    statusEl.classList.toggle('error', !result.valid);
  }

  function loadFromText(text) {
    const parsed = parseCsv(text || '');
    if (parsed.length === 0) {
      headers = [];
      rows = [];
    } else {
      headers = parsed[0];
      rows = parsed.slice(1);
    }
  }

  function renderGrid() {
    gridEl.innerHTML = '';
    if (headers.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'tool-description';
      empty.textContent = 'No columns yet. Add a column to get started.';
      gridEl.appendChild(empty);
      return;
    }

    const table = document.createElement('table');
    table.className = 'csv-grid-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    headers.forEach((h, colIdx) => {
      const th = document.createElement('th');
      const input = document.createElement('input');
      input.className = 'csv-cell csv-header-cell';
      input.value = h;
      addListener(input, 'input', () => {
        headers[colIdx] = input.value;
        persist();
        setStatus();
      });
      th.appendChild(input);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn csv-remove-col';
      removeBtn.textContent = '✕';
      removeBtn.title = 'Remove column';
      addListener(removeBtn, 'click', () => {
        headers.splice(colIdx, 1);
        rows = rows.map((row) => row.filter((_, i) => i !== colIdx));
        persist();
        setStatus();
        renderGrid();
      });
      th.appendChild(removeBtn);
      headRow.appendChild(th);
    });
    const headCorner = document.createElement('th');
    thead.appendChild(headRow);
    headRow.appendChild(headCorner);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    rows.forEach((row, rowIdx) => {
      const tr = document.createElement('tr');
      headers.forEach((_, colIdx) => {
        const td = document.createElement('td');
        const input = document.createElement('input');
        input.className = 'csv-cell';
        input.value = row[colIdx] !== undefined ? row[colIdx] : '';
        addListener(input, 'input', () => {
          row[colIdx] = input.value;
          persist();
          setStatus();
        });
        td.appendChild(input);
        tr.appendChild(td);
      });
      const td = document.createElement('td');
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn csv-remove-row';
      removeBtn.textContent = '✕';
      removeBtn.title = 'Remove row';
      addListener(removeBtn, 'click', () => {
        rows.splice(rowIdx, 1);
        persist();
        setStatus();
        renderGrid();
      });
      td.appendChild(removeBtn);
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    gridEl.appendChild(table);
  }

  return {
    mount(el, appInterface) {
      container = el;
      app = appInterface;
      listeners = [];

      const saved = app.state.get('csv-editor', { text: '' });
      loadFromText(saved.text || 'column1,column2\n,');

      const wrap = document.createElement('div');
      wrap.className = 'editor-view csv-editor';

      const h = document.createElement('h2');
      h.textContent = 'CSV Editor';
      wrap.appendChild(h);

      const p = document.createElement('p');
      p.className = 'tool-description';
      p.textContent = 'Edit CSV as a grid. Add or remove rows and columns, or edit the raw text directly below.';
      wrap.appendChild(p);

      const toolbar = document.createElement('div');
      toolbar.className = 'editor-toolbar';

      const addRowBtn = document.createElement('button');
      addRowBtn.type = 'button';
      addRowBtn.className = 'btn';
      addRowBtn.textContent = 'Add row';
      addListener(addRowBtn, 'click', () => {
        rows.push(headers.map(() => ''));
        persist();
        setStatus();
        renderGrid();
      });

      const addColBtn = document.createElement('button');
      addColBtn.type = 'button';
      addColBtn.className = 'btn';
      addColBtn.textContent = 'Add column';
      addListener(addColBtn, 'click', () => {
        const name = `column${headers.length + 1}`;
        headers.push(name);
        rows = rows.map((row) => [...row, '']);
        persist();
        setStatus();
        renderGrid();
      });

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn';
      copyBtn.textContent = 'Copy CSV';
      addListener(copyBtn, 'click', async () => {
        try {
          await navigator.clipboard.writeText(currentCsvText());
          app.notify('Copied to clipboard', 'success');
        } catch (err) {
          app.notify('Copy failed', 'error');
        }
      });

      toolbar.appendChild(addRowBtn);
      toolbar.appendChild(addColBtn);
      toolbar.appendChild(copyBtn);
      wrap.appendChild(toolbar);

      gridEl = document.createElement('div');
      gridEl.className = 'csv-grid';
      wrap.appendChild(gridEl);

      const rawLabel = document.createElement('div');
      rawLabel.className = 'tool-result-label';
      rawLabel.textContent = 'Raw CSV (edit and blur to apply)';
      wrap.appendChild(rawLabel);

      const rawArea = document.createElement('textarea');
      rawArea.className = 'editor-textarea csv-raw';
      rawArea.rows = 8;
      rawArea.value = currentCsvText();
      addListener(rawArea, 'change', () => {
        try {
          loadFromText(rawArea.value);
          persist();
          setStatus();
          renderGrid();
        } catch (err) {
          app.notify(`Could not parse CSV: ${err.message}`, 'error');
        }
      });
      wrap.appendChild(rawArea);

      statusEl = document.createElement('div');
      statusEl.className = 'editor-status';
      statusEl.setAttribute('aria-live', 'polite');
      wrap.appendChild(statusEl);

      container.innerHTML = '';
      container.appendChild(wrap);
      renderGrid();
      setStatus();

      // Keep the raw textarea in sync when the grid changes.
      const observer = () => {
        rawArea.value = currentCsvText();
      };
      gridEl.addEventListener('input', observer);
      listeners.push(() => gridEl.removeEventListener('input', observer));
    },
    unmount() {
      listeners.forEach((off) => off());
      listeners = [];
      if (container) container.innerHTML = '';
      container = null;
      app = null;
      statusEl = null;
      gridEl = null;
    },
  };
}
