import { validateXml } from '../tools/validate.js';
import { formatXml } from '../tools/format.js';
import { minifyXml } from '../tools/minify.js';

export function createXmlEditor() {
  let container = null;
  let app = null;
  let listeners = [];
  let textarea = null;
  let statusEl = null;

  function addListener(el, evt, fn) {
    el.addEventListener(evt, fn);
    listeners.push(() => el.removeEventListener(evt, fn));
  }

  function refresh() {
    const text = textarea.value;
    app.state.set('xml-editor', { text });
    if (text.trim() === '') {
      statusEl.textContent = 'No input';
      statusEl.classList.remove('error');
      return;
    }
    const result = validateXml(text);
    statusEl.textContent = result.message;
    statusEl.classList.toggle('error', !result.valid);
  }

  return {
    mount(el, appInterface) {
      container = el;
      app = appInterface;
      listeners = [];

      const saved = app.state.get('xml-editor', { text: '' });

      const wrap = document.createElement('div');
      wrap.className = 'editor-view xml-editor';

      const h = document.createElement('h2');
      h.textContent = 'XML Editor';
      wrap.appendChild(h);

      const p = document.createElement('p');
      p.className = 'tool-description';
      p.textContent = 'Edit XML with live well-formedness checking.';
      wrap.appendChild(p);

      const toolbar = document.createElement('div');
      toolbar.className = 'editor-toolbar';

      const formatBtn = document.createElement('button');
      formatBtn.type = 'button';
      formatBtn.className = 'btn';
      formatBtn.textContent = 'Beautify';
      addListener(formatBtn, 'click', () => {
        try {
          textarea.value = formatXml(textarea.value || '');
          refresh();
        } catch (err) {
          app.notify(err.message, 'error');
        }
      });

      const minifyBtn = document.createElement('button');
      minifyBtn.type = 'button';
      minifyBtn.className = 'btn';
      minifyBtn.textContent = 'Minify';
      addListener(minifyBtn, 'click', () => {
        try {
          textarea.value = minifyXml(textarea.value || '');
          refresh();
        } catch (err) {
          app.notify(err.message, 'error');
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

      textarea = document.createElement('textarea');
      textarea.className = 'editor-textarea';
      textarea.rows = 18;
      textarea.spellcheck = false;
      textarea.value = saved.text || '';
      wrap.appendChild(textarea);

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
    },
  };
}
