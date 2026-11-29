import { minifyHtmlText } from './parse.js';

export function minifyHtml(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide HTML text to minify.');
  }
  return minifyHtmlText(text);
}
