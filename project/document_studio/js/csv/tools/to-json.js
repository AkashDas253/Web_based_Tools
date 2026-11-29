import { parseCsvText } from './parse.js';

export function csvTextToJson(text, delimiter = ',') {
  const { data } = parseCsvText(text, delimiter);
  return JSON.stringify(data, null, 2);
}
