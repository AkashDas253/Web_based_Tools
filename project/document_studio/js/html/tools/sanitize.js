import { parseHtml, serializeHtml } from './parse.js';

const STRIPPED_TAGS = new Set(['script', 'style', 'iframe', 'object', 'embed', 'base']);
const URL_ATTRS = new Set(['href', 'src', 'action', 'formaction']);

function isDangerousUrl(value) {
  return /^\s*javascript:/i.test(value) || /^\s*data:text\/html/i.test(value);
}

function sanitizeNode(node) {
  if (node.type === 'text' || node.type === 'comment') return node;
  if (node.type === 'fragment') {
    return { ...node, children: node.children.filter((c) => !(c.type === 'element' && STRIPPED_TAGS.has(c.name))).map(sanitizeNode) };
  }
  const attrs = {};
  const order = [];
  for (const name of node.attributeOrder || Object.keys(node.attributes)) {
    if (name.startsWith('on')) continue; // event handlers
    const value = node.attributes[name];
    if (URL_ATTRS.has(name) && isDangerousUrl(value)) continue;
    attrs[name] = value;
    order.push(name);
  }
  const children = node.children
    .filter((c) => !(c.type === 'element' && STRIPPED_TAGS.has(c.name)))
    .map(sanitizeNode);
  return { ...node, attributes: attrs, attributeOrder: order, children };
}

// Strips <script>/<style>/<iframe>/<object>/<embed>/<base> elements entirely,
// removes event-handler attributes (onclick, onload, ...), and neutralizes
// javascript:/data:text/html URLs in href/src/action/formaction. This is a
// practical cleanup pass, not a security-audited sanitizer for untrusted
// content from the open web (documented limitation).
export function sanitizeHtml(text, indent = 2) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide HTML text to sanitize.');
  }
  const { fragment } = parseHtml(text);
  const cleaned = sanitizeNode(fragment);
  return serializeHtml(cleaned, indent);
}
