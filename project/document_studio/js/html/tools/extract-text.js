import { parseHtml, RAW_TEXT_ELEMENTS } from './parse.js';

const BLOCK_ELEMENTS = new Set([
  'p', 'div', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'tr',
  'table', 'ul', 'ol', 'section', 'article', 'header', 'footer',
  'blockquote', 'pre',
]);

function walk(node, out) {
  if (node.type === 'text') {
    out.push(node.value);
    return;
  }
  if (node.type === 'comment') return;
  if (node.type === 'fragment') {
    node.children.forEach((c) => walk(c, out));
    return;
  }
  if (RAW_TEXT_ELEMENTS.has(node.name)) return; // skip script/style content
  if (node.name === 'br') {
    out.push('\n');
    return;
  }
  const isBlock = BLOCK_ELEMENTS.has(node.name);
  if (isBlock) out.push('\n');
  node.children.forEach((c) => walk(c, out));
  if (isBlock) out.push('\n');
}

export function extractText(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide HTML text to extract from.');
  }
  const { fragment } = parseHtml(text);
  const parts = [];
  walk(fragment, parts);
  const joined = parts.join('');
  // Collapse runs of blank lines and surrounding whitespace on each line.
  const lines = joined.split('\n').map((l) => l.trim());
  const collapsed = [];
  for (const line of lines) {
    if (line === '' && collapsed[collapsed.length - 1] === '') continue;
    collapsed.push(line);
  }
  return collapsed.join('\n').trim();
}
