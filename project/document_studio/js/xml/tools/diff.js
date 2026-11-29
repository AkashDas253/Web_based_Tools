import { parseXml } from './parse.js';

function textContent(node) {
  return node.children
    .filter((c) => c.type === 'text' || c.type === 'cdata')
    .map((c) => c.value)
    .join('')
    .trim();
}

export function diffXmlNodes(a, b, path = '') {
  const changes = [];
  const p = path || `<${a.name}>`;

  if (a.name !== b.name) {
    changes.push({ path: p, type: 'changed', detail: `tag <${a.name}> -> <${b.name}>` });
    return changes;
  }

  const attrKeys = new Set([...Object.keys(a.attributes), ...Object.keys(b.attributes)]);
  for (const key of attrKeys) {
    const inA = Object.prototype.hasOwnProperty.call(a.attributes, key);
    const inB = Object.prototype.hasOwnProperty.call(b.attributes, key);
    if (!inA) changes.push({ path: p, type: 'added', detail: `@${key}="${b.attributes[key]}"` });
    else if (!inB) changes.push({ path: p, type: 'removed', detail: `@${key}="${a.attributes[key]}"` });
    else if (a.attributes[key] !== b.attributes[key]) {
      changes.push({ path: p, type: 'changed', detail: `@${key}: "${a.attributes[key]}" -> "${b.attributes[key]}"` });
    }
  }

  const aChildren = a.children.filter((c) => c.type === 'element');
  const bChildren = b.children.filter((c) => c.type === 'element');
  const aText = textContent(a);
  const bText = textContent(b);
  if (aChildren.length === 0 && bChildren.length === 0 && aText !== bText) {
    changes.push({ path: p, type: 'changed', detail: `text: "${aText}" -> "${bText}"` });
  }

  const maxLen = Math.max(aChildren.length, bChildren.length);
  for (let i = 0; i < maxLen; i += 1) {
    const childPath = `${p}/${aChildren[i] ? aChildren[i].name : bChildren[i].name}[${i + 1}]`;
    if (i >= aChildren.length) {
      changes.push({ path: childPath, type: 'added', detail: `element <${bChildren[i].name}>` });
    } else if (i >= bChildren.length) {
      changes.push({ path: childPath, type: 'removed', detail: `element <${aChildren[i].name}>` });
    } else {
      changes.push(...diffXmlNodes(aChildren[i], bChildren[i], childPath));
    }
  }
  return changes;
}

export function diffXmlText(textA, textB) {
  let a;
  let b;
  try {
    a = parseXml(textA);
  } catch (err) {
    throw new Error(`First document is not well-formed: ${err.message}`);
  }
  try {
    b = parseXml(textB);
  } catch (err) {
    throw new Error(`Second document is not well-formed: ${err.message}`);
  }
  return diffXmlNodes(a, b);
}

export function formatXmlDiff(changes) {
  if (changes.length === 0) return 'No differences.';
  return changes
    .map((c) => {
      const symbol = c.type === 'added' ? '+' : c.type === 'removed' ? '-' : '~';
      return `${symbol} ${c.path}: ${c.detail}`;
    })
    .join('\n');
}
