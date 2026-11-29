import { parseXml } from './parse.js';

// Validates XML well-formedness (not DTD/schema validity, which is out of
// scope for a native, dependency-free implementation).
export function validateXml(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide XML text to validate.');
  }
  try {
    const root = parseXml(text);
    return { valid: true, message: `Well-formed XML. Root element: <${root.name}>.` };
  } catch (err) {
    return { valid: false, message: `Not well-formed: ${err.message}` };
  }
}
