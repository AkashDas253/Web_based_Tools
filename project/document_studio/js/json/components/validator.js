import { createToolView } from '../../components/tool-view.js';
import { validateJson } from '../tools/validate.js';

export function createValidatorView() {
  return createToolView({
    id: 'json-validator',
    title: 'JSON Validator',
    description: 'Checks JSON for syntax errors and reports the line and column when available.',
    inputs: [
      { name: 'text', label: 'JSON text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => {
      const result = validateJson(text);
      if (!result.valid) throw new Error(result.message);
      return result.message;
    },
  });
}
