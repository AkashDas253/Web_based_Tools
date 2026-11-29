import { parseCsv, serializeRows } from './parse.js';

export const DELIMITERS = {
  comma: ',',
  tab: '\t',
  semicolon: ';',
  pipe: '|',
};

export function switchDelimiter(text, fromDelimiter, toDelimiter) {
  const rows = parseCsv(text, fromDelimiter);
  return serializeRows(rows, toDelimiter);
}
