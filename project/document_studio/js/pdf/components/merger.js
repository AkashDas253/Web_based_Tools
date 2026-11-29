import { loadVendor } from '../import.js';
import { mergePdfs } from '../tools/merge.js';
import { readFilesAsBytes, downloadBytes } from '../../tools/files.js';

export function createMergerView() {
  let container = null;
  let app = null;
  let listeners = [];
  let statusEl = null;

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
      h.textContent = 'PDF Merger';
      wrap.appendChild(h);

      const p = document.createElement('p');
      p.className = 'tool-description';
      p.textContent = 'Select two or more PDF files, in the order they should be combined, then merge and download.';
      wrap.appendChild(p);

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.pdf,application/pdf';
      fileInput.multiple = true;
      wrap.appendChild(fileInput);

      const mergeBtn = document.createElement('button');
      mergeBtn.type = 'button';
      mergeBtn.className = 'btn btn-primary';
      mergeBtn.textContent = 'Merge & Download';
      addListener(mergeBtn, 'click', async () => {
        const files = fileInput.files;
        if (!files || files.length < 2) {
          statusEl.textContent = 'Choose at least two PDF files.';
          statusEl.classList.add('error');
          return;
        }
        try {
          statusEl.textContent = 'Merging...';
          statusEl.classList.remove('error');
          const pairs = await readFilesAsBytes(files);
          const PDFLib = await loadVendor('pdfLib');
          const merged = await mergePdfs(PDFLib, pairs);
          downloadBytes('merged.pdf', merged, 'application/pdf');
          statusEl.textContent = `Merged ${pairs.length} files into merged.pdf.`;
          app.notify('Downloaded merged.pdf', 'success');
        } catch (err) {
          statusEl.textContent = `Error: ${err.message}`;
          statusEl.classList.add('error');
        }
      });
      wrap.appendChild(mergeBtn);

      statusEl = document.createElement('div');
      statusEl.className = 'editor-status';
      statusEl.setAttribute('aria-live', 'polite');
      wrap.appendChild(statusEl);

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
