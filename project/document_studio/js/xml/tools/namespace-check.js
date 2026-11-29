import { parseXml } from './parse.js';

function prefixOf(name) {
  const idx = name.indexOf(':');
  return idx === -1 ? null : name.slice(0, idx);
}

export function checkNamespaces(root) {
  const issues = [];

  function walk(node, declared, path) {
    const scope = new Set(declared);
    for (const [attrName, value] of Object.entries(node.attributes)) {
      if (attrName === 'xmlns') continue; // default namespace, not a prefix
      if (attrName.startsWith('xmlns:')) {
        scope.add(attrName.slice('xmlns:'.length));
      }
    }

    const elemPrefix = prefixOf(node.name);
    if (elemPrefix && elemPrefix !== 'xml' && !scope.has(elemPrefix)) {
      issues.push({ path, message: `Element <${node.name}> uses undeclared prefix "${elemPrefix}:".` });
    }
    for (const attrName of Object.keys(node.attributes)) {
      if (attrName.startsWith('xmlns')) continue;
      const attrPrefix = prefixOf(attrName);
      if (attrPrefix && attrPrefix !== 'xml' && !scope.has(attrPrefix)) {
        issues.push({ path, message: `Attribute "${attrName}" on <${node.name}> uses undeclared prefix "${attrPrefix}:".` });
      }
    }

    for (const child of node.children) {
      if (child.type === 'element') {
        walk(child, scope, `${path}/${child.name}`);
      }
    }
  }

  walk(root, new Set(), root.name);
  return {
    valid: issues.length === 0,
    issues,
    message: issues.length === 0 ? 'All namespace prefixes are declared.' : issues.map((i) => `${i.path}: ${i.message}`).join('\n'),
  };
}

export function checkNamespacesText(text) {
  const root = parseXml(text);
  return checkNamespaces(root);
}
