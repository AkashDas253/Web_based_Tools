// A small hand-written XML parser/serializer. Deliberately does not rely on
// the browser's DOMParser so the well-formedness logic is testable in plain
// Node and so error messages can report line/column precisely. Supports
// elements, attributes, text, CDATA, comments, and skips the XML prolog,
// DOCTYPE, and processing instructions. Enforces a single root element
// (well-formedness). Not a full XML 1.0 implementation (no external
// entities, no full DTD validation) — documented limitation.

const NAME_START = /[A-Za-z_]/;
const NAME_CHAR = /[A-Za-z0-9_.:-]/;

function isNameStart(ch) {
  return !!ch && NAME_START.test(ch);
}
function isNameChar(ch) {
  return !!ch && NAME_CHAR.test(ch);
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
  startsWith(s) {
    return this.text.startsWith(s, this.i);
  }
  advance(n = 1) {
    this.i += n;
  }
  eof() {
    return this.i >= this.len;
  }
  posOf(index) {
    let line = 1;
    let col = 1;
    for (let k = 0; k < index && k < this.text.length; k += 1) {
      if (this.text[k] === '\n') {
        line += 1;
        col = 1;
      } else {
        col += 1;
      }
    }
    return { line, column: col };
  }
  errorAt(index, message) {
    const { line, column } = this.posOf(index);
    const err = new Error(`${message} (line ${line}, column ${column})`);
    err.line = line;
    err.column = column;
    return err;
  }
}

function skipWhitespace(cur) {
  while (!cur.eof() && /\s/.test(cur.peek())) cur.advance();
}

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, body) => {
    if (body === 'amp') return '&';
    if (body === 'lt') return '<';
    if (body === 'gt') return '>';
    if (body === 'quot') return '"';
    if (body === 'apos') return "'";
    if (body[0] === '#') {
      const code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (Number.isNaN(code)) return match;
      return String.fromCodePoint(code);
    }
    return match;
  });
}

export function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function xmlEscapeAttr(value) {
  return xmlEscape(value).replace(/"/g, '&quot;');
}

function skipProlog(cur) {
  skipWhitespace(cur);
  while (true) {
    skipWhitespace(cur);
    if (cur.startsWith('<?')) {
      const end = cur.text.indexOf('?>', cur.i);
      if (end === -1) throw cur.errorAt(cur.i, 'Unterminated processing instruction.');
      cur.i = end + 2;
      continue;
    }
    if (cur.startsWith('<!--')) {
      const end = cur.text.indexOf('-->', cur.i);
      if (end === -1) throw cur.errorAt(cur.i, 'Unterminated comment.');
      cur.i = end + 3;
      continue;
    }
    if (cur.startsWith('<!DOCTYPE') || cur.startsWith('<!doctype')) {
      // Skip until matching top-level '>' (naive: does not handle nested
      // internal subset brackets beyond simple depth counting).
      let depth = 0;
      let j = cur.i;
      while (j < cur.len) {
        if (cur.text[j] === '[') depth += 1;
        else if (cur.text[j] === ']') depth -= 1;
        else if (cur.text[j] === '>' && depth <= 0) break;
        j += 1;
      }
      if (j >= cur.len) throw cur.errorAt(cur.i, 'Unterminated DOCTYPE declaration.');
      cur.i = j + 1;
      continue;
    }
    break;
  }
}

function parseName(cur) {
  const start = cur.i;
  if (!isNameStart(cur.peek())) {
    throw cur.errorAt(cur.i, `Expected a name but found "${cur.peek() || 'end of input'}".`);
  }
  cur.advance();
  while (!cur.eof() && isNameChar(cur.peek())) cur.advance();
  return cur.text.slice(start, cur.i);
}

function parseAttributes(cur) {
  const attrs = {};
  const order = [];
  while (true) {
    skipWhitespace(cur);
    if (cur.peek() === '/' || cur.peek() === '>' || cur.eof()) break;
    const attrStart = cur.i;
    const name = parseName(cur);
    skipWhitespace(cur);
    if (cur.peek() !== '=') {
      throw cur.errorAt(cur.i, `Expected "=" after attribute name "${name}".`);
    }
    cur.advance();
    skipWhitespace(cur);
    const quote = cur.peek();
    if (quote !== '"' && quote !== "'") {
      throw cur.errorAt(cur.i, `Expected a quoted value for attribute "${name}".`);
    }
    cur.advance();
    const valueStart = cur.i;
    while (!cur.eof() && cur.peek() !== quote) {
      if (cur.peek() === '<') throw cur.errorAt(cur.i, 'Attribute values may not contain "<".');
      cur.advance();
    }
    if (cur.eof()) throw cur.errorAt(attrStart, `Unterminated attribute value for "${name}".`);
    const rawValue = cur.text.slice(valueStart, cur.i);
    cur.advance(); // closing quote
    if (Object.prototype.hasOwnProperty.call(attrs, name)) {
      throw cur.errorAt(attrStart, `Duplicate attribute "${name}".`);
    }
    attrs[name] = decodeEntities(rawValue);
    order.push(name);
  }
  return { attrs, order };
}

function parseElement(cur) {
  const openStart = cur.i;
  if (cur.peek() !== '<') throw cur.errorAt(cur.i, 'Expected "<" to start an element.');
  cur.advance();
  const name = parseName(cur);
  const { attrs, order } = parseAttributes(cur);
  skipWhitespace(cur);

  if (cur.startsWith('/>')) {
    cur.advance(2);
    return { type: 'element', name, attributes: attrs, attributeOrder: order, children: [] };
  }
  if (cur.peek() !== '>') {
    throw cur.errorAt(cur.i, `Expected ">" or "/>" to close the start tag "<${name}>".`);
  }
  cur.advance();

  const children = [];
  while (true) {
    if (cur.eof()) {
      throw cur.errorAt(openStart, `Unclosed element "<${name}>": reached end of input before "</${name}>".`);
    }
    if (cur.startsWith('</')) {
      const closeStart = cur.i;
      cur.advance(2);
      const closeName = parseName(cur);
      skipWhitespace(cur);
      if (cur.peek() !== '>') {
        throw cur.errorAt(cur.i, `Expected ">" to close tag "</${closeName}>".`);
      }
      cur.advance();
      if (closeName !== name) {
        throw cur.errorAt(closeStart, `Mismatched closing tag: expected "</${name}>" but found "</${closeName}>".`);
      }
      break;
    }
    if (cur.startsWith('<!--')) {
      const end = cur.text.indexOf('-->', cur.i);
      if (end === -1) throw cur.errorAt(cur.i, 'Unterminated comment.');
      children.push({ type: 'comment', value: cur.text.slice(cur.i + 4, end) });
      cur.i = end + 3;
      continue;
    }
    if (cur.startsWith('<![CDATA[')) {
      const end = cur.text.indexOf(']]>', cur.i);
      if (end === -1) throw cur.errorAt(cur.i, 'Unterminated CDATA section.');
      children.push({ type: 'cdata', value: cur.text.slice(cur.i + 9, end) });
      cur.i = end + 3;
      continue;
    }
    if (cur.startsWith('<?')) {
      const end = cur.text.indexOf('?>', cur.i);
      if (end === -1) throw cur.errorAt(cur.i, 'Unterminated processing instruction.');
      cur.i = end + 2;
      continue;
    }
    if (cur.peek() === '<') {
      children.push(parseElement(cur));
      continue;
    }
    const textStart = cur.i;
    while (!cur.eof() && cur.peek() !== '<') cur.advance();
    const raw = cur.text.slice(textStart, cur.i);
    if (raw !== '') children.push({ type: 'text', value: decodeEntities(raw) });
  }

  return { type: 'element', name, attributes: attrs, attributeOrder: order, children };
}

export function parseXml(text) {
  if (typeof text !== 'string') throw new Error('XML input must be text.');
  const withoutBom = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const cur = new Cursor(withoutBom);
  skipProlog(cur);
  if (cur.eof()) throw cur.errorAt(cur.i, 'No root element found.');
  if (cur.peek() !== '<') throw cur.errorAt(cur.i, `Expected the root element but found "${cur.peek()}".`);
  const root = parseElement(cur);
  skipWhitespace(cur);
  while (!cur.eof()) {
    if (cur.startsWith('<!--')) {
      const end = cur.text.indexOf('-->', cur.i);
      if (end === -1) throw cur.errorAt(cur.i, 'Unterminated comment.');
      cur.i = end + 3;
      skipWhitespace(cur);
      continue;
    }
    if (cur.startsWith('<?')) {
      const end = cur.text.indexOf('?>', cur.i);
      if (end === -1) throw cur.errorAt(cur.i, 'Unterminated processing instruction.');
      cur.i = end + 2;
      skipWhitespace(cur);
      continue;
    }
    throw cur.errorAt(cur.i, 'Extra content found after the root element.');
  }
  return root;
}

function serializeAttributes(node) {
  const names = node.attributeOrder && node.attributeOrder.length === Object.keys(node.attributes).length
    ? node.attributeOrder
    : Object.keys(node.attributes);
  return names.map((name) => ` ${name}="${xmlEscapeAttr(node.attributes[name])}"`).join('');
}

// A text node that is entirely whitespace between element/comment siblings
// is treated as original formatting, not data, and is dropped when
// re-serializing (both pretty-print and minify recompute layout from
// scratch). A text node with any non-whitespace content is always kept
// verbatim, including its internal spacing — this preserves mixed content
// like "Hello <b>world</b>!" while discarding indentation newlines.
function meaningfulChildren(children) {
  return children.filter((c) => !(c.type === 'text' && c.value.trim() === ''));
}

// Serializes a parsed node tree back to XML text. `indent` > 0 pretty-prints
// with that many spaces per level and newlines; `indent` 0 produces a single
// minified line with no inter-tag whitespace. Original formatting whitespace
// is discarded and recomputed either way (see meaningfulChildren).
export function serializeXml(node, indent = 2) {
  const pretty = indent > 0;
  function walk(n, depth) {
    const pad = pretty ? '  '.repeat(depth) : '';
    const nl = pretty ? '\n' : '';
    if (n.type === 'text') return xmlEscape(n.value);
    if (n.type === 'comment') return `${pad}<!--${n.value}-->`;
    if (n.type === 'cdata') return `${pad}<![CDATA[${n.value}]]>`;

    const attrs = serializeAttributes(n);
    const kids = meaningfulChildren(n.children);
    if (kids.length === 0) {
      return `${pad}<${n.name}${attrs} />`;
    }
    const onlyText = kids.length === 1 && kids[0].type === 'text';
    if (onlyText) {
      return `${pad}<${n.name}${attrs}>${xmlEscape(kids[0].value)}</${n.name}>`;
    }
    const inner = kids.map((c) => walk(c, depth + 1)).join(nl);
    return `${pad}<${n.name}${attrs}>${nl}${inner}${nl}${pad}</${n.name}>`;
  }
  return walk(node, 0);
}

export function formatXmlText(text, indent = 2) {
  const root = parseXml(text);
  return serializeXml(root, indent);
}

export function minifyXmlText(text) {
  const root = parseXml(text);
  return serializeXml(root, 0);
}
