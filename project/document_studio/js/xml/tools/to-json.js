import { parseXml } from './parse.js';

function textContent(node) {
  return node.children
    .filter((c) => c.type === 'text' || c.type === 'cdata')
    .map((c) => c.value)
    .join('')
    .trim();
}

// Converts a parsed element node to a JSON-friendly value. Attributes become
// "@name" keys; repeated same-name children become arrays; a leaf element
// (no child elements, no attributes) becomes a plain string; mixed content
// (text alongside child elements) adds a "#text" key.
export function xmlNodeToJson(node) {
  const elementChildren = node.children.filter((c) => c.type === 'element');
  const hasAttrs = Object.keys(node.attributes).length > 0;
  const text = textContent(node);

  if (elementChildren.length === 0) {
    if (!hasAttrs) return text;
    const result = {};
    for (const [key, value] of Object.entries(node.attributes)) {
      result[`@${key}`] = value;
    }
    if (text !== '') result['#text'] = text;
    return result;
  }

  const result = {};
  for (const [key, value] of Object.entries(node.attributes)) {
    result[`@${key}`] = value;
  }
  if (text !== '') result['#text'] = text;

  const grouped = new Map();
  for (const child of elementChildren) {
    if (!grouped.has(child.name)) grouped.set(child.name, []);
    grouped.get(child.name).push(xmlNodeToJson(child));
  }
  for (const [name, values] of grouped.entries()) {
    result[name] = values.length === 1 ? values[0] : values;
  }
  return result;
}

export function xmlToJson(root) {
  return { [root.name]: xmlNodeToJson(root) };
}

export function xmlTextToJson(text) {
  const root = parseXml(text);
  return JSON.stringify(xmlToJson(root), null, 2);
}
