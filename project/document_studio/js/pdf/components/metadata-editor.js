import { loadVendor } from '../import.js';
import { readMetadata, writeMetadata, formatMetadata } from '../tools/metadata.js';
import { downloadBytes } from '../../tools/files.js';

export function createMetadataEditorView() {
  let container = null;
  let app = null;
  let listeners = [];
  let bytes = null;
  let fields = {};
  let readonlyEl = null;
  let statusEl = null;

  function addListener(el, evt, fn) {
    el.addEventListener(evt, fn);
    listeners.push(() => el.removeEventListener(evt, fn));
  }

  async function loadFile(file) {
    try {
      bytes = new Uint8Array(await file.arrayBuffer());
      const PDFLib = await loadVendor('pdfLib');
      const meta = await readMetadata(PDFLib, bytes);
      fields.title.value = meta.title;
      fields.author.value = meta.author;
      fields.subject.value = meta.subject;
      fields.keywords.value = meta.keywords;
      readonlyEl.textContent = formatMetadata(meta);
      statusEl.textContent = `Loaded "${file.name}".`;
      statusEl.classList.remove('error');
    } catch (err) {
      statusEl.textContent = `Could not read metadata: ${err.message}`;
      statusEl.classList.add('error');
    }
  }

  async function save() {
    if (!bytes) {
      app.notify('Load a PDF first.', 'error');
      return;
    }
    try {
      const PDFLib = await loadVendor('pdfLib');
      const updated = await writeMetadata(PDFLib, bytes, {
        title: fields.title.value,
        author: fields.author.value,
        subject: fields.subject.value,
        keywords: fields.keywords.value,
      });
      downloadBytes('updated-metadata.pdf', updated, 'application/pdf');
      app.notify('Downloaded updated-metadata.pdf', 'success');
    } catch (err) {
      app.notify(`Could not save: ${err.message}`, 'error');
    }
  }

  function field(name, label) {
    const wrap = document.createElement('div');
    wrap.className = 'field';
    const l = document.createElement('label');
    l.textContent = label;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'field-control';
    wrap.appendChild(l);
    wrap.appendChild(input);
    fields[name] = input;
    return wrap;
  }

  return {
    mount(el, appInterface) {
      container = el;
      app = appInterface;
      listeners = [];
      bytes = null;
      fields = {};

      const wrap = document.createElement('div');
      wrap.className = 'tool-view';

      const h = document.createElement('h2');
      h.textContent = 'PDF Metadata Viewer / Editor';
      wrap.appendChild(h);

      const p = document.createElement('p');
      p.className = 'tool-description';
      p.textContent = 'View a PDF\u2019s metadata, edit the title/author/subject/keywords, and download an updated copy. Note: PDF stores keywords as one string, so commas you type are kept only as word separators, not preserved literally.';
      wrap.appendChild(p);

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.pdf,application/pdf';
      wrap.appendChild(fileInput);
      addListener(fileInput, 'change', () => {
        const file = fileInput.files && fileInput.files[0];
        if (file) loadFile(file);
      });

      const form = document.createElement('div');
      form.className = 'tool-form';
      form.appendChild(field('title', 'Title'));
      form.appendChild(field('author', 'Author'));
      form.appendChild(field('subject', 'Subject'));
      form.appendChild(field('keywords', 'Keywords (comma-separated)'));
      wrap.appendChild(form);

      readonlyEl = document.createElement('pre');
      readonlyEl.className = 'tool-result';
      readonlyEl.textContent = 'No file loaded.';
      wrap.appendChild(readonlyEl);

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn btn-primary';
      saveBtn.textContent = 'Update & Download';
      addListener(saveBtn, 'click', save);
      wrap.appendChild(saveBtn);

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
      bytes = null;
      fields = {};
    },
  };
}
