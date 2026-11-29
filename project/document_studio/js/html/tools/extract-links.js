import { parseHtml } from './parse.js';

function textOf(node) {
  const parts = [];
  function walk(n) {
    if (n.type === 'text') parts.push(n.value);
    else if (n.type === 'element') n.children.forEach(walk);
  }
  walk(node);
  return parts.join('').trim();
}

function walkAll(node, callback) {
  if (node.type === 'element') callback(node);
  const children = node.children || [];
  for (const child of children) walkAll(child, callback);
}

export function extractLinks(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide HTML text to extract links from.');
  }
  const { fragment } = parseHtml(text);
  const links = [];
  walkAll(fragment, (node) => {
    if (node.name === 'a' && node.attributes.href !== undefined) {
      links.push({ type: 'link', url: node.attributes.href, text: textOf(node) });
    } else if (node.name === 'img' && node.attributes.src !== undefined) {
      links.push({ type: 'image', url: node.attributes.src, text: node.attributes.alt || '' });
    }
  });
  if (links.length === 0) throw new Error('No links or images found.');
  return links;
}

export function formatLinks(links) {
  return links
    .map((l) => (l.type === 'image' ? `[image] ${l.url}${l.text ? ` (alt: ${l.text})` : ''}` : `[link]  ${l.url}${l.text ? ` (${l.text})` : ''}`))
    .join('\n');
}

export function extractLinksText(text) {
  return formatLinks(extractLinks(text));
}
