import { parseHtml } from './parse.js';

function textContent(node) {
  return node.children
    .filter((c) => c.type === 'text')
    .map((c) => c.value)
    .join('')
    .trim();
}

function meaningfulChildren(children) {
  return children.filter((c) => !(c.type === 'text' && c.value.trim() === ''));
}

function diffElements(a, b, path) {
  const changes = [];
  if (a.name !== b.name) {
    changes.push({ path, type: 'changed', detail: `tag <${a.name}> -> <${b.name}>` });
    return changes;
  }
  const attrKeys = new Set([...Object.keys(a.attributes), ...Object.keys(b.attributes)]);
  for (const key of attrKeys) {
    const inA = Object.prototype.hasOwnProperty.call(a.attributes, key);
    const inB = Object.prototype.hasOwnProperty.call(b.attributes, key);
    if (!inA) changes.push({ path, type: 'added', detail: `${key}="${b.attributes[key]}"` });
    else if (!inB) changes.push({ path, type: 'removed', detail: `${key}="${a.attributes[key]}"` });
    else if (a.attributes[key] !== b.attributes[key]) {
      changes.push({ path, type: 'changed', detail: `${key}: "${a.attributes[key]}" -> "${b.attributes[key]}"` });
    }
  }

  const aChildren = meaningfulChildren(a.children).filter((c) => c.type === 'element');
  const bChildren = meaningfulChildren(b.children).filter((c) => c.type === 'element');
  const aText = textContent(a);
  const bText = textContent(b);
  if (aChildren.length === 0 && bChildren.length === 0 && aText !== bText) {
    changes.push({ path, type: 'changed', detail: `text: "${aText}" -> "${bText}"` });
  }

  const maxLen = Math.max(aChildren.length, bChildren.length);
  for (let i = 0; i < maxLen; i += 1) {
    const childPath = `${path}/${aChildren[i] ? aChildren[i].name : bChildren[i].name}[${i + 1}]`;
    if (i >= aChildren.length) {
      changes.push({ path: childPath, type: 'added', detail: `element <${bChildren[i].name}>` });
    } else if (i >= bChildren.length) {
      changes.push({ path: childPath, type: 'removed', detail: `element <${aChildren[i].name}>` });
    } else {
      changes.push(...diffElements(aChildren[i], bChildren[i], childPath));
    }
  }
  return changes;
}

export function diffHtmlNodes(fragmentA, fragmentB) {
  const aTop = meaningfulChildren(fragmentA.children).filter((c) => c.type === 'element');
  const bTop = meaningfulChildren(fragmentB.children).filter((c) => c.type === 'element');
  const changes = [];
  const maxLen = Math.max(aTop.length, bTop.length);
  for (let i = 0; i < maxLen; i += 1) {
    const path = `[${i + 1}]`;
    if (i >= aTop.length) changes.push({ path, type: 'added', detail: `element <${bTop[i].name}>` });
    else if (i >= bTop.length) changes.push({ path, type: 'removed', detail: `element <${aTop[i].name}>` });
    else changes.push(...diffElements(aTop[i], bTop[i], path));
  }
  return changes;
}

export function diffHtmlText(textA, textB) {
  const a = parseHtml(textA).fragment;
  const b = parseHtml(textB).fragment;
  return diffHtmlNodes(a, b);
}

export function formatHtmlDiff(changes) {
  if (changes.length === 0) return 'No differences.';
  return changes
    .map((c) => {
      const symbol = c.type === 'added' ? '+' : c.type === 'removed' ? '-' : '~';
      return `${symbol} ${c.path}: ${c.detail}`;
    })
    .join('\n');
}
