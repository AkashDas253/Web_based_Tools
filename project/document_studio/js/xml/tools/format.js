import { formatXmlText } from './parse.js';

export function formatXml(text, indentSize = 2) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide XML text to format.');
  }
  return formatXmlText(text, indentSize);
}
