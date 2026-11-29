import { parseHtml } from './parse.js';

// Checks tag balance (unclosed elements, stray closing tags, auto-closed
// elements from a mismatch). Not full HTML5 validity (no attribute/content
// model checks) — a native, dependency-free tag-balance check only.
export function validateHtml(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Provide HTML text to validate.');
  }
  const { issues } = parseHtml(text);
  if (issues.length === 0) {
    return { valid: true, message: 'No tag-balance issues found.', issues };
  }
  const summary = issues.slice(0, 10).map((i) => i.message).join('; ');
  const more = issues.length > 10 ? ` (+${issues.length - 10} more)` : '';
  return { valid: false, message: `${issues.length} issue(s) found: ${summary}${more}`, issues };
}
