import { readFilesAsText } from '../tools/files.js';

// A bulk operation always takes several files of the SAME format and applies
// one operation to each. `run(files, extraValues)` receives {name, content}
// pairs and must return a string summary/result to display.
export function createBulkView(options) {
  const { id, title, description, extraInputs = [], run, fileAccept } = options;

  let container = null;
  let app = null;
  let listeners = [];
  let extraFields = {};

  function addListener(el, evt, fn) {
    el.addEventListener(evt, fn);
    listeners.push(() => el.removeEventListener(evt, fn));
  }

  function collectExtra() {
    const values = {};
    for (const input of extraInputs) {
      const el = extraFields[input.name];
      values[input.name] = input.type === 'checkbox' ? el.checked : el.value;
    }
    return values;
  }

  return {
    mount(el, appInterface) {
      container = el;
      app = appInterface;
      listeners = [];
      extraFields = {};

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

      const form = document.createElement('div');
      form.className = 'tool-form';
      for (const input of extraInputs) {
        const fieldWrap = document.createElement('div');
        fieldWrap.className = 'field';
        const label = document.createElement('label');
        label.textContent = input.label;
        fieldWrap.appendChild(label);
        const fieldEl = document.createElement(input.type === 'select' ? 'select' : 'input');
        if (input.type === 'select') {
          (input.options || []).forEach((opt) => {
            const o = document.createElement('option');
            o.value = typeof opt === 'object' ? opt.value : opt;
            o.textContent = typeof opt === 'object' ? opt.label : opt;
            fieldEl.appendChild(o);
          });
        } else {
          fieldEl.type = input.type || 'text';
          if (input.default !== undefined) fieldEl.value = input.default;
        }
        fieldEl.className = 'field-control';
        extraFields[input.name] = fieldEl;
        fieldWrap.appendChild(fieldEl);
        form.appendChild(fieldWrap);
      }
      wrap.appendChild(form);

      const fileField = document.createElement('div');
      fileField.className = 'field';
      const fileLabel = document.createElement('label');
      fileLabel.textContent = 'Files';
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.multiple = true;
      if (fileAccept) fileInput.accept = fileAccept;
      fileField.appendChild(fileLabel);
      fileField.appendChild(fileInput);
      wrap.appendChild(fileField);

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

      async function execute() {
        const files = fileInput.files;
        if (!files || files.length === 0) {
          resultEl.textContent = 'No input';
          resultEl.classList.remove('error');
          return;
        }
        try {
          const pairs = await readFilesAsText(files);
          const extra = collectExtra();
          resultEl.textContent = await run(pairs, extra);
          resultEl.classList.remove('error');
        } catch (err) {
          resultEl.textContent = `Error: ${err.message}`;
          resultEl.classList.add('error');
        }
      }

      addListener(fileInput, 'change', execute);
      for (const input of extraInputs) {
        const el = extraFields[input.name];
        addListener(el, input.type === 'checkbox' || input.type === 'select' ? 'change' : 'input', execute);
      }

      container.innerHTML = '';
      container.appendChild(wrap);
    },
    unmount() {
      listeners.forEach((off) => off());
      listeners = [];
      if (container) container.innerHTML = '';
      container = null;
      app = null;
      extraFields = {};
    },
  };
}
