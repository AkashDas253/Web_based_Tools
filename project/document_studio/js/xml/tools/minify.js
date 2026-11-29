import { minifyXmlText } from './parse.js';

export function minifyXml(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide XML text to minify.');
  }
  return minifyXmlText(text);
}
