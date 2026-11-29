import { parseXml } from '../tools/parse.js';

function renderNode(node) {
  if (node.type === 'text') {
    const span = document.createElement('span');
    span.className = 'json-token json-string';
    span.textContent = node.value;
    return span;
  }
  if (node.type === 'comment') {
    const span = document.createElement('span');
    span.className = 'json-token json-null';
    span.textContent = `<!--${node.value}-->`;
    return span;
  }
  if (node.type === 'cdata') {
    const span = document.createElement('span');
    span.className = 'json-token json-number';
    span.textContent = `<![CDATA[${node.value}]]>`;
    return span;
  }

  const meaningfulChildren = node.children.filter((c) => !(c.type === 'text' && c.value.trim() === ''));
  const wrap = document.createElement('div');
  wrap.className = 'json-node';

  const attrText = Object.entries(node.attributes)
    .map(([k, v]) => ` ${k}="${v}"`)
    .join('');

  if (meaningfulChildren.length === 0) {
    const span = document.createElement('span');
    span.className = 'json-token json-key';
    span.textContent = `<${node.name}${attrText} />`;
    wrap.appendChild(span);
    return wrap;
  }

  const details = document.createElement('details');
  details.open = true;
  const summary = document.createElement('summary');
  summary.textContent = `<${node.name}${attrText}> (${meaningfulChildren.length} ${meaningfulChildren.length === 1 ? 'child' : 'children'})`;
  details.appendChild(summary);

  const list = document.createElement('div');
  list.className = 'json-children';
  for (const child of meaningfulChildren) {
    const row = document.createElement('div');
    row.className = 'json-row';
    row.appendChild(renderNode(child));
    list.appendChild(row);
  }
  details.appendChild(list);
  wrap.appendChild(details);
  return wrap;
}

export function createTreeViewerView() {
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
    app.state.set('xml-tree-viewer', { text });
    if (text.trim() === '') {
      statusEl.textContent = 'No input';
      statusEl.classList.remove('error');
      treeEl.innerHTML = '';
      return;
    }
    try {
      const root = parseXml(text);
      statusEl.textContent = 'Well-formed';
      statusEl.classList.remove('error');
      treeEl.innerHTML = '';
      treeEl.appendChild(renderNode(root));
    } catch (err) {
      statusEl.textContent = `Not well-formed: ${err.message}`;
      statusEl.classList.add('error');
      treeEl.innerHTML = '';
    }
  }

  return {
    mount(el, appInterface) {
      container = el;
      app = appInterface;
      listeners = [];

      const saved = app.state.get('xml-tree-viewer', { text: '' });

      const wrap = document.createElement('div');
      wrap.className = 'tool-view';

      const h = document.createElement('h2');
      h.textContent = 'XML Tree Viewer';
      wrap.appendChild(h);

      const p = document.createElement('p');
      p.className = 'tool-description';
      p.textContent = 'Paste XML to inspect it as an interactive, collapsible tree.';
      wrap.appendChild(p);

      textarea = document.createElement('textarea');
      textarea.className = 'field-control';
      textarea.rows = 10;
      textarea.value = saved.text || '';
      wrap.appendChild(textarea);

      statusEl = document.createElement('div');
      statusEl.className = 'editor-status';
      statusEl.setAttribute('aria-live', 'polite');
      wrap.appendChild(statusEl);

      treeEl = document.createElement('div');
      treeEl.className = 'json-tree';
      wrap.appendChild(treeEl);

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
