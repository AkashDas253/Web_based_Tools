// Escapes/unescapes a string for embedding as a JSON string literal value
// (not for formatting a whole document).
export function escapeJsonString(text) {
  if (typeof text !== 'string') throw new Error('Input must be text.');
  return JSON.stringify(text);
}

export function unescapeJsonString(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide a JSON-escaped string to unescape.');
  }
  let input = text.trim();
  if (!(input.startsWith('"') && input.endsWith('"'))) {
    input = `"${input}"`;
  }
  try {
    const value = JSON.parse(input);
    if (typeof value !== 'string') {
      throw new Error('Input does not decode to a string.');
    }
    return value;
  } catch (err) {
    throw new Error(`Could not unescape: ${err.message}`);
  }
}
