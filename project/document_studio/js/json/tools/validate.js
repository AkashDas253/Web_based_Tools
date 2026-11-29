// Validates JSON text. On failure, returns a readable error with line/column
// derived from the error's reported character position (V8-style messages).
export function validateJson(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide JSON text to validate.');
  }
  try {
    const value = JSON.parse(text);
    return {
      valid: true,
      value,
      message: 'Valid JSON.',
    };
  } catch (err) {
    const pos = locateErrorPosition(text, err.message || '');
    const base = `Invalid JSON: ${err.message}`;
    return {
      valid: false,
      value: null,
      message: pos ? `${base} (line ${pos.line}, column ${pos.column})` : base,
      line: pos ? pos.line : null,
      column: pos ? pos.column : null,
    };
  }
}

export function locateErrorPosition(text, errorMessage) {
  // Modern V8 sometimes reports "... (line L column C)" directly.
  const direct = /line (\d+) column (\d+)/.exec(errorMessage);
  if (direct) {
    return { line: Number(direct[1]), column: Number(direct[2]) };
  }
  // Older V8 (and some error paths) report only a character position.
  const posMatch = /position (\d+)/.exec(errorMessage);
  if (!posMatch) return null;
  const pos = Number(posMatch[1]);
  let line = 1;
  let col = 1;
  for (let i = 0; i < pos && i < text.length; i += 1) {
    if (text[i] === '\n') {
      line += 1;
      col = 1;
    } else {
      col += 1;
    }
  }
  return { line, column: col };
}
