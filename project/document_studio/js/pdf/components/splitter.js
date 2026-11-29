import { loadVendor } from '../import.js';
import { splitPdf } from '../tools/split.js';
import { downloadBytes } from '../../tools/files.js';

export function createSplitterView() {
  let container = null;
  let app = null;
  let listeners = [];
  let statusEl = null;
  let resultsEl = null;

  function addListener(el, evt, fn) {
    el.addEventListener(evt, fn);
    listeners.push(() => el.removeEventListener(evt, fn));
  }

  return {
    mount(el, appInterface) {
      container = el;
      app = appInterface;
      listeners = [];

      const wrap = document.createElement('div');
      wrap.className = 'tool-view';

      const h = document.createElement('h2');
      h.textContent = 'PDF Splitter';
      wrap.appendChild(h);

      const p = document.createElement('p');
      p.className = 'tool-description';
      p.textContent = 'Choose a PDF and a comma-separated list of pages/ranges. Each comma-separated segment becomes its own downloadable file, e.g. "1-3,5" makes two files: pages 1-3, and page 5.';
      wrap.appendChild(p);

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.pdf,application/pdf';
      wrap.appendChild(fileInput);

      const rangeField = document.createElement('div');
      rangeField.className = 'field';
      const rangeLabel = document.createElement('label');
      rangeLabel.textContent = 'Pages / ranges';
      const rangeInput = document.createElement('input');
      rangeInput.type = 'text';
      rangeInput.className = 'field-control';
      rangeInput.placeholder = 'e.g. 1-3,5,8-10';
      rangeField.appendChild(rangeLabel);
      rangeField.appendChild(rangeInput);
      wrap.appendChild(rangeField);

      const splitBtn = document.createElement('button');
      splitBtn.type = 'button';
      splitBtn.className = 'btn btn-primary';
      splitBtn.textContent = 'Split';
      addListener(splitBtn, 'click', async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) {
          statusEl.textContent = 'Choose a PDF file.';
          statusEl.classList.add('error');
          return;
        }
        try {
          statusEl.textContent = 'Splitting...';
          statusEl.classList.remove('error');
          resultsEl.innerHTML = '';
          const bytes = new Uint8Array(await file.arrayBuffer());
          const PDFLib = await loadVendor('pdfLib');
          const baseName = file.name.replace(/\.pdf$/i, '');
          const outputs = await splitPdf(PDFLib, bytes, rangeInput.value, baseName);
          statusEl.textContent = `Created ${outputs.length} file(s).`;
          for (const out of outputs) {
            const row = document.createElement('div');
            row.className = 'tool-actions';
            const label = document.createElement('span');
            label.textContent = out.name;
            const dlBtn = document.createElement('button');
            dlBtn.type = 'button';
            dlBtn.className = 'btn';
            dlBtn.textContent = 'Download';
            addListener(dlBtn, 'click', () => downloadBytes(out.name, out.bytes, 'application/pdf'));
            row.appendChild(label);
            row.appendChild(dlBtn);
            resultsEl.appendChild(row);
          }
        } catch (err) {
          statusEl.textContent = `Error: ${err.message}`;
          statusEl.classList.add('error');
        }
      });
      wrap.appendChild(splitBtn);

      statusEl = document.createElement('div');
      statusEl.className = 'editor-status';
      statusEl.setAttribute('aria-live', 'polite');
      wrap.appendChild(statusEl);

      resultsEl = document.createElement('div');
      resultsEl.className = 'pdf-split-results';
      wrap.appendChild(resultsEl);

      container.innerHTML = '';
      container.appendChild(wrap);
    },
    unmount() {
      listeners.forEach((off) => off());
      listeners = [];
      if (container) container.innerHTML = '';
      container = null;
      app = null;
    },
  };
}
