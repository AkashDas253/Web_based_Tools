import { decodeEntities } from './parse.js';

// Encodes the characters that are unsafe to leave literal in HTML text:
// & < > " '. This is a general text-escaping encode, not a full named-entity
// encoder (round-tripping a decoded "&copy;" re-encodes only if it contains
// one of these five characters, which it won't).
export function encodeEntities(text) {
  if (typeof text !== 'string') throw new Error('Input must be text.');
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export { decodeEntities };
