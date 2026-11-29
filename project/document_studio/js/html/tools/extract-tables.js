import { parseHtml } from './parse.js';

function cellText(cellNode) {
  const parts = [];
  function walk(n) {
    if (n.type === 'text') parts.push(n.value);
    else if (n.type === 'element') n.children.forEach(walk);
  }
  walk(cellNode);
  return parts.join('').trim();
}

function findAll(node, name, out = []) {
  if (node.type === 'element' && node.name === name) out.push(node);
  const children = node.children || [];
  for (const child of children) {
    if (child.type === 'element') findAll(child, name, out);
  }
  return out;
}

// Extracts every <table> in the document as a 2D array of cell text (th/td,
// in row order). Rowspan/colspan are not expanded (documented limitation) —
// each cell appears once, in its literal grid position as written.
export function extractTables(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide HTML text to extract tables from.');
  }
  const { fragment } = parseHtml(text);
  const tables = findAll(fragment, 'table');
  if (tables.length === 0) {
    throw new Error('No <table> elements found.');
  }
  return tables.map((table) => {
    const rows = findAll(table, 'tr');
    return rows.map((row) => {
      const cells = row.children.filter((c) => c.type === 'element' && (c.name === 'td' || c.name === 'th'));
      return cells.map(cellText);
    });
  });
}

function csvEscape(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function tablesToCsv(tables) {
  return tables
    .map((rows, i) => {
      const csv = rows.map((row) => row.map(csvEscape).join(',')).join('\n');
      return tables.length > 1 ? `--- Table ${i + 1} ---\n${csv}` : csv;
    })
    .join('\n\n');
}

export function tablesToJson(tables) {
  const result = tables.map((rows) => {
    if (rows.length === 0) return [];
    const [header, ...body] = rows;
    return body.map((row) => {
      const obj = {};
      header.forEach((h, i) => {
        obj[h || `column_${i + 1}`] = row[i] !== undefined ? row[i] : '';
      });
      return obj;
    });
  });
  return JSON.stringify(tables.length === 1 ? result[0] : result, null, 2);
}

export function extractTablesText(text, format = 'csv') {
  const tables = extractTables(text);
  return format === 'json' ? tablesToJson(tables) : tablesToCsv(tables);
}
