import { parseCsv } from './parse.js';

// Validates row/column consistency: every data row should have the same
// number of fields as the header. Returns {valid, message, issues}.
export function validateCsv(text, delimiter = ',') {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide CSV text to validate.');
  }
  let rows;
  try {
    rows = parseCsv(text, delimiter);
  } catch (err) {
    return { valid: false, message: `Parse error: ${err.message}`, issues: [] };
  }
  if (rows.length === 0) {
    return { valid: false, message: 'No rows found.', issues: [] };
  }
  const headerLen = rows[0].length;
  const issues = [];
  for (let i = 1; i < rows.length; i += 1) {
    if (rows[i].length !== headerLen) {
      issues.push({ line: i + 1, expected: headerLen, actual: rows[i].length });
    }
  }
  if (issues.length === 0) {
    return { valid: true, message: `Valid CSV: ${rows.length - 1} data row(s), ${headerLen} column(s).`, issues };
  }
  const summary = issues
    .slice(0, 10)
    .map((iss) => `line ${iss.line}: expected ${iss.expected} column(s), got ${iss.actual}`)
    .join('; ');
  const more = issues.length > 10 ? ` (+${issues.length - 10} more)` : '';
  return { valid: false, message: `${issues.length} row(s) with mismatched column count: ${summary}${more}`, issues };
}
