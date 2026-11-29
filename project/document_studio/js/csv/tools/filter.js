import { parseCsvText, toCsvText } from './parse.js';

export function filterRows(headers, data, column, operator, value) {
  if (!headers.includes(column)) {
    throw new Error(`Column "${column}" not found. Available: ${headers.join(', ')}`);
  }
  let test;
  if (operator === 'equals') {
    test = (cell) => cell === value;
  } else if (operator === 'contains') {
    test = (cell) => cell.includes(value);
  } else if (operator === 'startsWith') {
    test = (cell) => cell.startsWith(value);
  } else if (operator === 'regex') {
    let re;
    try {
      re = new RegExp(value);
    } catch (err) {
      throw new Error(`Invalid regular expression: ${err.message}`);
    }
    test = (cell) => re.test(cell);
  } else {
    throw new Error(`Unknown operator "${operator}".`);
  }
  return data.filter((row) => test(String(row[column])));
}

export function filterCsvText(text, column, operator, value, delimiter = ',') {
  const { headers, data } = parseCsvText(text, delimiter);
  const filtered = filterRows(headers, data, column, operator, value);
  return toCsvText(headers, filtered, delimiter);
}
