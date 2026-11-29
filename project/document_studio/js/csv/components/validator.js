import { createToolView } from '../../components/tool-view.js';
import { validateCsv } from '../tools/validate.js';

export function createValidatorView() {
  return createToolView({
    id: 'csv-validator',
    title: 'CSV Validator',
    description: 'Checks that every row has the same number of columns as the header.',
    inputs: [
      { name: 'text', label: 'CSV text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => {
      const result = validateCsv(text);
      if (!result.valid) throw new Error(result.message);
      return result.message;
    },
  });
}
