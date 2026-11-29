import { validateHtml } from '../tools/validate.js';
import { formatHtml } from '../tools/format.js';
import { minifyHtml } from '../tools/minify.js';

export function createHtmlEditor() {
  let container = null;
  let app = null;
  let listeners = [];
  let textarea = null;
  let statusEl = null;
  let previewFrame = null;

  function addListener(el, evt, fn) {
    el.addEventListener(evt, fn);
    listeners.push(() => el.removeEventListener(evt, fn));
  }

  function refresh() {
    const text = textarea.value;
    app.state.set('html-editor', { text });
    if (text.trim() === '') {
      statusEl.textContent = 'No input';
      statusEl.classList.remove('error');
      previewFrame.srcdoc = '';
      return;
    }
    const result = validateHtml(text);
    statusEl.textContent = result.message;
    statusEl.classList.toggle('error', !result.valid);
    // The preview renders in a sandboxed iframe with scripts disabled, so
    // pasted markup cannot execute in the app's own page.
    previewFrame.srcdoc = text;
  }

  return {
    mount(el, appInterface) {
      container = el;
      app = appInterface;
      listeners = [];

      const saved = app.state.get('html-editor', { text: '' });

      const wrap = document.createElement('div');
      wrap.className = 'editor-view html-editor';

      const h = document.createElement('h2');
      h.textContent = 'HTML Editor';
      wrap.appendChild(h);

      const p = document.createElement('p');
      p.className = 'tool-description';
      p.textContent = 'Edit HTML with a live, sandboxed preview and tag-balance checking.';
      wrap.appendChild(p);

      const toolbar = document.createElement('div');
      toolbar.className = 'editor-toolbar';

      const formatBtn = document.createElement('button');
      formatBtn.type = 'button';
      formatBtn.className = 'btn';
      formatBtn.textContent = 'Beautify';
      addListener(formatBtn, 'click', () => {
        try {
          textarea.value = formatHtml(textarea.value || '');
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
          textarea.value = minifyHtml(textarea.value || '');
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

      const layout = document.createElement('div');
      layout.className = 'editor-layout';

      textarea = document.createElement('textarea');
      textarea.className = 'editor-textarea';
      textarea.rows = 18;
      textarea.spellcheck = false;
      textarea.value = saved.text || '';
      layout.appendChild(textarea);

      previewFrame = document.createElement('iframe');
      previewFrame.className = 'html-preview-frame';
      previewFrame.setAttribute('sandbox', ''); // scripts, forms, popups all disabled
      previewFrame.setAttribute('title', 'HTML preview');
      layout.appendChild(previewFrame);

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
      previewFrame = null;
    },
  };
}
