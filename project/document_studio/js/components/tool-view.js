function createField(input, savedValues) {
  const wrap = document.createElement('div');
  wrap.className = 'field';

  const label = document.createElement('label');
  label.textContent = input.label;
  label.htmlFor = `f-${input.name}`;
  wrap.appendChild(label);

  let el;
  const saved = savedValues ? savedValues[input.name] : undefined;
  const value = saved !== undefined ? saved : input.default;

  if (input.type === 'textarea') {
    el = document.createElement('textarea');
    el.value = value ?? '';
    el.rows = input.rows || 8;
  } else if (input.type === 'select') {
    el = document.createElement('select');
    (input.options || []).forEach((opt) => {
      const o = document.createElement('option');
      const optVal = typeof opt === 'object' ? opt.value : opt;
      const optLabel = typeof opt === 'object' ? opt.label : opt;
      o.value = optVal;
      o.textContent = optLabel;
      if (optVal === value) o.selected = true;
      el.appendChild(o);
    });
  } else if (input.type === 'checkbox') {
    el = document.createElement('input');
    el.type = 'checkbox';
    el.checked = !!value;
  } else if (input.type === 'file') {
    el = document.createElement('input');
    el.type = 'file';
    if (input.multiple) el.multiple = true;
  } else {
    el = document.createElement('input');
    el.type = input.type || 'text';
    if (value !== undefined && value !== null) el.value = value;
  }
  el.id = `f-${input.name}`;
  el.name = input.name;
  el.className = 'field-control';
  wrap.appendChild(el);
  return { wrap, el };
}

export function createToolView(options) {
  const {
    id,
    title,
    description,
    inputs = [],
    run,
    preview,
    previewText,
    previewItems,
  } = options;

  let container = null;
  let app = null;
  let fields = {};
  let runToken = 0;
  let listeners = [];

  function addListener(el, evt, fn) {
    el.addEventListener(evt, fn);
    listeners.push(() => el.removeEventListener(evt, fn));
  }

  function collectValues() {
    const values = {};
    for (const input of inputs) {
      const { el } = fields[input.name];
      if (input.type === 'checkbox') {
        values[input.name] = el.checked;
      } else if (input.type === 'file') {
        values[input.name] = input.multiple ? Array.from(el.files || []) : (el.files && el.files[0]) || null;
      } else if (input.type === 'number') {
        values[input.name] = el.value === '' ? null : Number(el.value);
      } else {
        values[input.name] = el.value;
      }
    }
    return values;
  }

  function persistValues(values) {
    if (!app) return;
    const toSave = {};
    for (const input of inputs) {
      if (input.persist === false || input.type === 'file') continue;
      toSave[input.name] = values[input.name];
    }
    app.state.set(id, toSave);
  }

  function isEmpty(values) {
    return inputs.every((input) => {
      const v = values[input.name];
      if (input.type === 'checkbox') return false;
      if (input.type === 'file') return !v || (Array.isArray(v) && v.length === 0);
      return v === '' || v === null || v === undefined;
    });
  }

  async function execute(resultEl, richEl, previewEl) {
    const values = collectValues();
    persistValues(values);
    const token = ++runToken;

    if (preview && previewEl) {
      try {
        const p = preview(values);
        previewEl.hidden = !p;
        previewEl.textContent = p || '';
      } catch (err) {
        previewEl.hidden = true;
      }
    }

    if (isEmpty(values)) {
      resultEl.textContent = 'No input';
      resultEl.classList.remove('error');
      richEl.hidden = true;
      richEl.innerHTML = '';
      return;
    }

    resultEl.classList.remove('error');
    resultEl.textContent = 'Running...';
    try {
      const out = await run(values);
      if (token !== runToken) return;
      richEl.innerHTML = '';
      richEl.hidden = true;
      if (out && typeof out === 'object' && typeof out.rich === 'function') {
        out.rich(richEl);
        richEl.hidden = false;
        resultEl.textContent = out.text || '';
      } else {
        resultEl.textContent = typeof out === 'string' ? out : JSON.stringify(out);
      }
    } catch (err) {
      if (token !== runToken) return;
      resultEl.textContent = `Error: ${err.message || err}`;
      resultEl.classList.add('error');
    }
  }

  return {
    mount(el, appInterface) {
      container = el;
      app = appInterface;
      listeners = [];
      fields = {};
      runToken = 0;

      const savedValues = app.state.get(id, {});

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
      for (const input of inputs) {
        const { wrap: fieldWrap, el: fieldEl } = createField(input, savedValues);
        fields[input.name] = { el: fieldEl };
        form.appendChild(fieldWrap);
      }
      wrap.appendChild(form);

      let previewEl = null;
      if (preview) {
        previewEl = document.createElement('pre');
        previewEl.className = 'tool-preview';
        previewEl.hidden = true;
        wrap.appendChild(previewEl);
      }

      const richEl = document.createElement('div');
      richEl.className = 'tool-rich';
      richEl.hidden = true;
      wrap.appendChild(richEl);

      const resultWrap = document.createElement('div');
      resultWrap.className = 'tool-result-wrap';
      const resultLabel = document.createElement('div');
      resultLabel.className = 'tool-result-label';
      resultLabel.textContent = 'Result';
      const resultEl = document.createElement('pre');
      resultEl.className = 'tool-result';
      resultEl.setAttribute('aria-live', 'polite');
      resultEl.textContent = previewText || '';
      resultWrap.appendChild(resultLabel);
      resultWrap.appendChild(resultEl);
      wrap.appendChild(resultWrap);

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

      const runBtn = document.createElement('button');
      runBtn.type = 'button';
      runBtn.className = 'btn btn-primary';
      runBtn.textContent = 'Regenerate';
      addListener(runBtn, 'click', () => execute(resultEl, richEl, previewEl));
      actions.appendChild(runBtn);
      wrap.appendChild(actions);

      for (const input of inputs) {
        const { el: fieldEl } = fields[input.name];
        const evt = input.type === 'checkbox' || input.type === 'select' || input.type === 'file' ? 'change' : 'input';
        addListener(fieldEl, evt, () => execute(resultEl, richEl, previewEl));
      }

      container.innerHTML = '';
      container.appendChild(wrap);
      execute(resultEl, richEl, previewEl);
    },
    unmount() {
      listeners.forEach((off) => off());
      listeners = [];
      runToken += 1;
      if (container) container.innerHTML = '';
      container = null;
      app = null;
      fields = {};
    },
  };
}
