import { formatHtmlText } from './parse.js';

export function formatHtml(text, indentSize = 2) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide HTML text to format.');
  }
  return formatHtmlText(text, indentSize);
}
