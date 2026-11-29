import { readFilesAsText } from '../tools/files.js';

// A converter tool always does one thing: take this doc type's source text
// and produce another format's text. `convert(text)` must be synchronous or
// return a Promise, and throw a readable Error on invalid input. Bulk mode
// reuses the same convert function across multiple uploaded files.
export function createConverterView(options) {
  const { id, title, description, convert, fileAccept, placeholder } = options;

  let container = null;
  let app = null;
  let listeners = [];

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
      h.textContent = title;
      wrap.appendChild(h);

      if (description) {
        const p = document.createElement('p');
        p.className = 'tool-description';
        p.textContent = description;
        wrap.appendChild(p);
      }

      const bulkField = document.createElement('div');
      bulkField.className = 'field field-inline';
      const bulkLabel = document.createElement('label');
      bulkLabel.textContent = 'Bulk mode (multiple files)';
      const bulkCheckbox = document.createElement('input');
      bulkCheckbox.type = 'checkbox';
      bulkField.appendChild(bulkLabel);
      bulkField.appendChild(bulkCheckbox);
      wrap.appendChild(bulkField);

      const singleArea = document.createElement('div');
      const textarea = document.createElement('textarea');
      textarea.className = 'field-control';
      textarea.rows = 10;
      if (placeholder) textarea.placeholder = placeholder;
      singleArea.appendChild(textarea);
      wrap.appendChild(singleArea);

      const bulkArea = document.createElement('div');
      bulkArea.hidden = true;
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.multiple = true;
      if (fileAccept) fileInput.accept = fileAccept;
      bulkArea.appendChild(fileInput);
      wrap.appendChild(bulkArea);

      const resultEl = document.createElement('pre');
      resultEl.className = 'tool-result';
      resultEl.setAttribute('aria-live', 'polite');
      resultEl.textContent = 'No input';
      wrap.appendChild(resultEl);

      const actions = document.createElement('div');
      actions.className = 'tool-actions';
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn';
      copyBtn.textContent = 'Copy result';
      addListener(copyBtn, 'click', async () => {
        try {
          await navigator.clipboard.writeText(resultEl.textContent || '');
          app.notify('Copied to clipboard', 'success');
        } catch (err) {
          app.notify('Copy failed', 'error');
        }
      });
      actions.appendChild(copyBtn);
      wrap.appendChild(actions);

      async function runSingle() {
        if (!textarea.value.trim()) {
          resultEl.textContent = 'No input';
          resultEl.classList.remove('error');
          return;
        }
        try {
          resultEl.textContent = await convert(textarea.value);
          resultEl.classList.remove('error');
        } catch (err) {
          resultEl.textContent = `Error: ${err.message}`;
          resultEl.classList.add('error');
        }
      }

      async function runBulk() {
        const files = fileInput.files;
        if (!files || files.length === 0) {
          resultEl.textContent = 'No input';
          resultEl.classList.remove('error');
          return;
        }
        try {
          const pairs = await readFilesAsText(files);
          const outputs = [];
          for (const f of pairs) {
            try {
              outputs.push(`--- ${f.name} ---\n${await convert(f.content)}`);
            } catch (err) {
              outputs.push(`--- ${f.name} ---\nError: ${err.message}`);
            }
          }
          resultEl.textContent = outputs.join('\n\n');
          resultEl.classList.remove('error');
        } catch (err) {
          resultEl.textContent = `Error: ${err.message}`;
          resultEl.classList.add('error');
        }
      }

      addListener(textarea, 'input', runSingle);
      addListener(fileInput, 'change', runBulk);
      addListener(bulkCheckbox, 'change', () => {
        const bulk = bulkCheckbox.checked;
        singleArea.hidden = bulk;
        bulkArea.hidden = !bulk;
        resultEl.textContent = 'No input';
        resultEl.classList.remove('error');
      });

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
