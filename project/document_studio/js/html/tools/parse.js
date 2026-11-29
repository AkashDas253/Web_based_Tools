// A small hand-written, lenient HTML parser/serializer. Deliberately not the
// browser's DOMParser, so it stays testable in plain Node. Unlike the XML
// parser, this one never throws on malformed markup — real-world HTML is
// routinely imbalanced, and browsers recover rather than reject. Mismatched
// or unclosed tags are recorded as `issues` instead, for tools (like the
// Validator) that want to report them. Not a full HTML5 tree-construction
// implementation: no implicit tag-closing rules beyond void elements and
// stray/unclosed-tag recovery, and only a common subset of named entities
// is decoded (documented limitation).

export const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

export const RAW_TEXT_ELEMENTS = new Set(['script', 'style']);

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  nbsp: '\u00a0', copy: '\u00a9', reg: '\u00ae', trade: '\u2122',
  mdash: '\u2014', ndash: '\u2013', hellip: '\u2026',
  lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d',
};

export function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, body) => {
    if (NAMED_ENTITIES[body] !== undefined) return NAMED_ENTITIES[body];
    if (body[0] === '#') {
      const code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (Number.isNaN(code)) return match;
      return String.fromCodePoint(code);
    }
    return match;
  });
}

export function htmlEscape(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function htmlEscapeAttr(value) {
  return htmlEscape(value).replace(/"/g, '&quot;');
}

const NAME_CHARS = /[^\s=/>]/;

function isNameChar(ch) {
  return !!ch && NAME_CHARS.test(ch);
}

class Cursor {
  constructor(text) {
    this.text = text;
    this.i = 0;
    this.len = text.length;
  }
  peek(offset = 0) {
    return this.text[this.i + offset];
  }
  startsWith(s, ignoreCase = false) {
    if (!ignoreCase) return this.text.startsWith(s, this.i);
    return this.text.slice(this.i, this.i + s.length).toLowerCase() === s.toLowerCase();
  }
  eof() {
    return this.i >= this.len;
  }
}

function skipWhitespace(cur) {
  while (!cur.eof() && /\s/.test(cur.peek())) cur.i += 1;
}

function parseAttributes(cur) {
  const attrs = {};
  const order = [];
  while (true) {
    skipWhitespace(cur);
    const ch = cur.peek();
    if (ch === '/' || ch === '>' || cur.eof()) break;
    const nameStart = cur.i;
    while (!cur.eof() && isNameChar(cur.peek())) cur.i += 1;
    const name = cur.text.slice(nameStart, cur.i).toLowerCase();
    if (name === '') {
      cur.i += 1; // skip a stray character rather than loop forever
      continue;
    }
    skipWhitespace(cur);
    let value = '';
    if (cur.peek() === '=') {
      cur.i += 1;
      skipWhitespace(cur);
      const quote = cur.peek();
      if (quote === '"' || quote === "'") {
        cur.i += 1;
        const valStart = cur.i;
        while (!cur.eof() && cur.peek() !== quote) cur.i += 1;
        value = decodeEntities(cur.text.slice(valStart, cur.i));
        if (!cur.eof()) cur.i += 1;
      } else {
        const valStart = cur.i;
        while (!cur.eof() && !/[\s>]/.test(cur.peek())) cur.i += 1;
        value = decodeEntities(cur.text.slice(valStart, cur.i));
      }
    }
    if (!Object.prototype.hasOwnProperty.call(attrs, name)) {
      attrs[name] = value;
      order.push(name);
    }
  }
  return { attrs, order };
}

// Parses HTML into a fragment (array of top-level nodes) plus a list of
// balance issues found along the way. Never throws.
export function parseHtml(text) {
  if (typeof text !== 'string') throw new Error('HTML input must be text.');
  const cur = new Cursor(text);
  const issues = [];
  const root = { type: 'fragment', children: [] };
  const stack = [root];

  function current() {
    return stack[stack.length - 1];
  }

  while (!cur.eof()) {
    if (cur.startsWith('<!--')) {
      const end = cur.text.indexOf('-->', cur.i);
      const close = end === -1 ? cur.len : end;
      current().children.push({ type: 'comment', value: cur.text.slice(cur.i + 4, close) });
      cur.i = end === -1 ? cur.len : end + 3;
      continue;
    }
    if (cur.startsWith('<!', false) || cur.startsWith('<?', false)) {
      // DOCTYPE or processing-instruction-like content: skip to next '>'.
      const end = cur.text.indexOf('>', cur.i);
      cur.i = end === -1 ? cur.len : end + 1;
      continue;
    }
    if (cur.peek() === '<' && cur.peek(1) === '/') {
      const closeStart = cur.i;
      cur.i += 2;
      const nameStart = cur.i;
      while (!cur.eof() && isNameChar(cur.peek())) cur.i += 1;
      const closeName = cur.text.slice(nameStart, cur.i).toLowerCase();
      skipWhitespace(cur);
      if (cur.peek() === '>') cur.i += 1;

      let matchDepth = -1;
      for (let d = stack.length - 1; d >= 1; d -= 1) {
        if (stack[d].name === closeName) {
          matchDepth = d;
          break;
        }
      }
      if (matchDepth === -1) {
        issues.push({ type: 'stray-close', name: closeName, message: `Stray closing tag "</${closeName}>" with no matching open tag.` });
      } else {
        while (stack.length - 1 > matchDepth - 1 && stack.length > matchDepth) {
          if (stack.length - 1 > matchDepth) {
            issues.push({ type: 'auto-closed', name: stack[stack.length - 1].name, message: `Element <${stack[stack.length - 1].name}> was auto-closed by "</${closeName}>".` });
          }
          stack.pop();
          if (stack.length - 1 === matchDepth) break;
        }
      }
      continue;
    }
    if (cur.peek() === '<' && isNameChar(cur.peek(1))) {
      const tagStart = cur.i;
      cur.i += 1;
      const nameStart = cur.i;
      while (!cur.eof() && isNameChar(cur.peek())) cur.i += 1;
      const name = cur.text.slice(nameStart, cur.i).toLowerCase();
      const { attrs, order } = parseAttributes(cur);
      skipWhitespace(cur);
      let selfClosed = false;
      if (cur.peek() === '/' && cur.peek(1) === '>') {
        selfClosed = true;
        cur.i += 2;
      } else if (cur.peek() === '>') {
        cur.i += 1;
      } else {
        // Malformed start tag (e.g. stray '<'): treat '<' as text and retry.
        current().children.push({ type: 'text', value: '<' });
        cur.i = tagStart + 1;
        continue;
      }

      const node = { type: 'element', name, attributes: attrs, attributeOrder: order, children: [] };
      current().children.push(node);

      if (VOID_ELEMENTS.has(name) || selfClosed) {
        continue;
      }
      if (RAW_TEXT_ELEMENTS.has(name)) {
        const closeTag = `</${name}`;
        const idx = cur.text.toLowerCase().indexOf(closeTag, cur.i);
        const rawEnd = idx === -1 ? cur.len : idx;
        node.children.push({ type: 'text', value: cur.text.slice(cur.i, rawEnd), raw: true });
        if (idx === -1) {
          issues.push({ type: 'unclosed', name, message: `Element <${name}> was never closed.` });
          cur.i = cur.len;
        } else {
          cur.i = idx;
          const gt = cur.text.indexOf('>', cur.i);
          cur.i = gt === -1 ? cur.len : gt + 1;
        }
        continue;
      }
      stack.push(node);
      continue;
    }

    const textStart = cur.i;
    while (!cur.eof() && cur.peek() !== '<') cur.i += 1;
    const raw = cur.text.slice(textStart, cur.i);
    if (raw !== '') current().children.push({ type: 'text', value: decodeEntities(raw) });
  }

  for (let d = stack.length - 1; d >= 1; d -= 1) {
    issues.push({ type: 'unclosed', name: stack[d].name, message: `Element <${stack[d].name}> was never closed.` });
  }

  return { fragment: root, issues };
}

function serializeAttributes(node) {
  const names = node.attributeOrder && node.attributeOrder.length === Object.keys(node.attributes).length
    ? node.attributeOrder
    : Object.keys(node.attributes);
  return names
    .map((name) => (node.attributes[name] === '' ? ` ${name}` : ` ${name}="${htmlEscapeAttr(node.attributes[name])}"`))
    .join('');
}

function meaningfulChildren(children) {
  return children.filter((c) => !(c.type === 'text' && !c.raw && c.value.trim() === ''));
}

// Serializes a fragment/node tree back to HTML. `indent` > 0 pretty-prints;
// `indent` 0 minifies (drops inter-tag formatting whitespace, same policy
// as the XML serializer).
export function serializeHtml(node, indent = 2) {
  const pretty = indent > 0;
  function walk(n, depth) {
    const pad = pretty ? '  '.repeat(depth) : '';
    const nl = pretty ? '\n' : '';
    if (n.type === 'text') return n.raw ? n.value : htmlEscape(n.value);
    if (n.type === 'comment') return `${pad}<!--${n.value}-->`;
    if (n.type === 'fragment') {
      return meaningfulChildren(n.children).map((c) => walk(c, depth)).join(nl);
    }

    const attrs = serializeAttributes(n);
    if (VOID_ELEMENTS.has(n.name)) {
      return `${pad}<${n.name}${attrs}>`;
    }
    const kids = meaningfulChildren(n.children);
    if (kids.length === 0) {
      return `${pad}<${n.name}${attrs}></${n.name}>`;
    }
    const onlyText = kids.length === 1 && kids[0].type === 'text';
    if (onlyText) {
      return `${pad}<${n.name}${attrs}>${kids[0].raw ? kids[0].value : htmlEscape(kids[0].value)}</${n.name}>`;
    }
    const inner = kids.map((c) => walk(c, depth + 1)).join(nl);
    return `${pad}<${n.name}${attrs}>${nl}${inner}${nl}${pad}</${n.name}>`;
  }
  if (node.type === 'fragment') return walk(node, 0);
  return walk(node, 0);
}

export function formatHtmlText(text, indent = 2) {
  const { fragment } = parseHtml(text);
  return serializeHtml(fragment, indent);
}

export function minifyHtmlText(text) {
  const { fragment } = parseHtml(text);
  return serializeHtml(fragment, 0);
}
