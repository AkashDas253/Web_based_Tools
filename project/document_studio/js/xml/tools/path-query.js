import { parseXml, serializeXml } from './parse.js';

// Simple subset: /segment/segment[n]/@attr or segment/segment[n] (relative).
// No wildcards, predicates (other than a positional [n]), or axes. A leading
// segment matching the document's root element name is consumed as the
// root itself rather than a child.
export function parsePathSegments(path) {
  const parts = path.split('/').filter((p) => p !== '');
  if (parts.length === 0) throw new Error('Enter a path, e.g. /root/items/item[1]/name');
  return parts.map((part) => {
    if (part.startsWith('@')) return { attr: part.slice(1) };
    const match = /^([A-Za-z_][\w.:-]*)(?:\[(\d+)\])?$/.exec(part);
    if (!match) throw new Error(`Invalid path segment "${part}".`);
    return { name: match[1], index: match[2] ? Number(match[2]) : null };
  });
}

function childElements(node, name) {
  return node.children.filter((c) => c.type === 'element' && c.name === name);
}

export function queryXmlPath(root, path) {
  const segments = parsePathSegments(path);
  let cursor = root;
  let start = 0;
  if (segments[0] && segments[0].name === root.name) start = 1;

  for (let i = start; i < segments.length; i += 1) {
    const seg = segments[i];
    if (seg.attr !== undefined) {
      if (i !== segments.length - 1) throw new Error('"@attr" may only appear as the final path segment.');
      if (!Object.prototype.hasOwnProperty.call(cursor.attributes, seg.attr)) {
        throw new Error(`Attribute "${seg.attr}" not found on <${cursor.name}>.`);
      }
      return cursor.attributes[seg.attr];
    }
    const matches = childElements(cursor, seg.name);
    if (matches.length === 0) throw new Error(`No <${seg.name}> child found under <${cursor.name}>.`);
    if (seg.index !== null) {
      if (seg.index < 1 || seg.index > matches.length) {
        throw new Error(`Index [${seg.index}] out of range for <${seg.name}> (found ${matches.length}).`);
      }
      cursor = matches[seg.index - 1];
    } else if (matches.length === 1) {
      cursor = matches[0];
    } else {
      throw new Error(`Multiple <${seg.name}> children found under <${cursor.name}>; add an index, e.g. ${seg.name}[1].`);
    }
  }

  const textChildren = cursor.children.filter((c) => c.type === 'text' && c.value.trim() !== '');
  const elementChildren = cursor.children.filter((c) => c.type === 'element');
  if (elementChildren.length === 0 && textChildren.length <= 1) {
    return textChildren.length === 1 ? textChildren[0].value : '';
  }
  return serializeXml(cursor, 2);
}

export function queryXmlPathText(text, path) {
  const root = parseXml(text);
  return queryXmlPath(root, path);
}
