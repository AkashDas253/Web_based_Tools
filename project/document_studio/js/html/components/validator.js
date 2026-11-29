import { createToolView } from '../../components/tool-view.js';
import { validateHtml } from '../tools/validate.js';

export function createValidatorView() {
  return createToolView({
    id: 'html-validator',
    title: 'HTML Validator',
    description: 'Checks tag balance (unclosed, mismatched, or stray closing tags). Not full HTML5 validity.',
    inputs: [
      { name: 'text', label: 'HTML text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => {
      const result = validateHtml(text);
      if (!result.valid) throw new Error(result.message);
      return result.message;
    },
  });
}
