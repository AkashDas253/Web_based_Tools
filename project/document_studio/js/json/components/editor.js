import { validateJson } from '../tools/validate.js';

function buildTree(value, container) {
  container.innerHTML = '';
  container.appendChild(renderNode(value));
}

function renderNode(value) {
  if (value === null) return textNode('null', 'json-null');
  if (Array.isArray(value)) return renderCollection(value.map((v, i) => [String(i), v]), '[', ']');
  if (typeof value === 'object') return renderCollection(Object.entries(value), '{', '}');
  if (typeof value === 'string') return textNode(JSON.stringify(value), 'json-string');
  if (typeof value === 'number') return textNode(String(value), 'json-number');
  if (typeof value === 'boolean') return textNode(String(value), 'json-boolean');
  return textNode(String(value), '');
}

function textNode(text, cls) {
  const span = document.createElement('span');
  span.className = `json-token ${cls}`;
  span.textContent = text;
  return span;
}

function renderCollection(entries, open, close) {
  const wrap = document.createElement('div');
  wrap.className = 'json-node';
  if (entries.length === 0) {
    wrap.appendChild(textNode(`${open}${close}`, 'json-punct'));
    return wrap;
  }
  const details = document.createElement('details');
  details.open = true;
  const summary = document.createElement('summary');
  summary.textContent = `${open} ${entries.length} ${entries.length === 1 ? 'item' : 'items'} ${close}`;
  details.appendChild(summary);

  const list = document.createElement('div');
  list.className = 'json-children';
  for (const [key, val] of entries) {
    const row = document.createElement('div');
    row.className = 'json-row';
    const keySpan = document.createElement('span');
    keySpan.className = 'json-key';
    keySpan.textContent = `${key}: `;
    row.appendChild(keySpan);
    row.appendChild(renderNode(val));
    list.appendChild(row);
  }
  details.appendChild(list);
  wrap.appendChild(details);
  return wrap;
}

export function createJsonEditor() {
  let container = null;
  let app = null;
  let listeners = [];
  let textarea = null;
  let statusEl = null;
  let treeEl = null;

  function addListener(el, evt, fn) {
    el.addEventListener(evt, fn);
    listeners.push(() => el.removeEventListener(evt, fn));
  }

  function refresh() {
    const text = textarea.value;
    app.state.set('json-editor', { text });
    if (text.trim() === '') {
      statusEl.textContent = 'No input';
      statusEl.classList.remove('error');
      treeEl.innerHTML = '';
      return;
    }
    const result = validateJson(text);
    if (result.valid) {
      statusEl.textContent = 'Valid JSON';
      statusEl.classList.remove('error');
      buildTree(result.value, treeEl);
    } else {
      statusEl.textContent = result.message;
      statusEl.classList.add('error');
      treeEl.innerHTML = '';
    }
  }

  return {
    mount(el, appInterface) {
      container = el;
      app = appInterface;
      listeners = [];

      const saved = app.state.get('json-editor', { text: '' });

      const wrap = document.createElement('div');
      wrap.className = 'editor-view json-editor';

      const h = document.createElement('h2');
      h.textContent = 'JSON Editor';
      wrap.appendChild(h);

      const p = document.createElement('p');
      p.className = 'tool-description';
      p.textContent = 'Edit JSON with live validation and an interactive tree view.';
      wrap.appendChild(p);

      const toolbar = document.createElement('div');
      toolbar.className = 'editor-toolbar';

      const formatBtn = document.createElement('button');
      formatBtn.type = 'button';
      formatBtn.className = 'btn';
      formatBtn.textContent = 'Beautify';
      addListener(formatBtn, 'click', () => {
        const result = validateJson(textarea.value || '');
        if (result.valid) {
          textarea.value = JSON.stringify(result.value, null, 2);
          refresh();
        } else {
          app.notify(result.message, 'error');
        }
      });

      const minifyBtn = document.createElement('button');
      minifyBtn.type = 'button';
      minifyBtn.className = 'btn';
      minifyBtn.textContent = 'Minify';
      addListener(minifyBtn, 'click', () => {
        const result = validateJson(textarea.value || '');
        if (result.valid) {
          textarea.value = JSON.stringify(result.value);
          refresh();
        } else {
          app.notify(result.message, 'error');
        }
      });

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn';
      copyBtn.textContent = 'Copy';
      addListener(copyBtn, 'click', async () => {
        try {
          await navigator.clipboard.writeText(textarea.value || '');
          app.notify('Copied to clipboard', 'success');
        } catch (err) {
          app.notify('Copy failed', 'error');
        }
      });

      toolbar.appendChild(formatBtn);
      toolbar.appendChild(minifyBtn);
      toolbar.appendChild(copyBtn);
      wrap.appendChild(toolbar);

      const layout = document.createElement('div');
      layout.className = 'editor-layout';

      textarea = document.createElement('textarea');
      textarea.className = 'editor-textarea';
      textarea.rows = 18;
      textarea.spellcheck = false;
      textarea.value = saved.text || '';
      layout.appendChild(textarea);

      treeEl = document.createElement('div');
      treeEl.className = 'json-tree';
      layout.appendChild(treeEl);

      wrap.appendChild(layout);

      statusEl = document.createElement('div');
      statusEl.className = 'editor-status';
      statusEl.setAttribute('aria-live', 'polite');
      wrap.appendChild(statusEl);

      addListener(textarea, 'input', refresh);

      container.innerHTML = '';
      container.appendChild(wrap);
      refresh();
    },
    unmount() {
      listeners.forEach((off) => off());
      listeners = [];
      if (container) container.innerHTML = '';
      container = null;
      app = null;
      textarea = null;
      statusEl = null;
      treeEl = null;
    },
  };
}
