function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isValidTagName(name) {
  return /^[A-Za-z_][A-Za-z0-9_.-]*$/.test(name);
}

function buildNode(key, value, indent) {
  const pad = '  '.repeat(indent);
  const tag = isValidTagName(key) ? key : 'item';

  if (value === null || value === undefined) {
    return `${pad}<${tag} />`;
  }
  if (Array.isArray(value)) {
    return value.map((item) => buildNode(tag, item, indent)).join('\n');
  }
  if (typeof value === 'object') {
    const children = Object.entries(value)
      .map(([k, v]) => buildNode(k, v, indent + 1))
      .join('\n');
    if (children === '') return `${pad}<${tag}></${tag}>`;
    return `${pad}<${tag}>\n${children}\n${pad}</${tag}>`;
  }
  return `${pad}<${tag}>${xmlEscape(value)}</${tag}>`;
}

// Converts a JSON value to XML. Objects and arrays nest naturally; array
// items repeat the parent's tag name. Root element name is configurable.
export function jsonToXml(value, rootName = 'root') {
  const root = isValidTagName(rootName) ? rootName : 'root';
  if (Array.isArray(value)) {
    const children = value.map((item) => buildNode('item', item, 1)).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<${root}>\n${children}\n</${root}>`;
  }
  if (value !== null && typeof value === 'object') {
    const children = Object.entries(value)
      .map(([k, v]) => buildNode(k, v, 1))
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<${root}>\n${children}\n</${root}>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<${root}>${xmlEscape(value)}</${root}>`;
}

export function jsonTextToXml(text, rootName = 'root') {
  let value;
  try {
    value = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err.message}`);
  }
  return jsonToXml(value, rootName);
}
