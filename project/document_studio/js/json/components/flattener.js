import { createToolView } from '../../components/tool-view.js';
import { flattenText, unflattenText } from '../tools/flatten.js';

export function createFlattenerView() {
  return createToolView({
    id: 'json-flattener',
    title: 'JSON Flattener / Unflattener',
    description: 'Converts nested JSON to dot-notation keys, or expands dot-notation keys back into nested JSON.',
    inputs: [
      { name: 'text', label: 'JSON text', type: 'textarea', rows: 12 },
      {
        name: 'mode',
        label: 'Direction',
        type: 'select',
        options: [
          { value: 'flatten', label: 'Flatten (nested -> dot notation)' },
          { value: 'unflatten', label: 'Unflatten (dot notation -> nested)' },
        ],
        default: 'flatten',
      },
      { name: 'separator', label: 'Separator', type: 'text', default: '.' },
    ],
    run: ({ text, mode, separator }) => {
      const sep = separator || '.';
      const result = mode === 'unflatten' ? unflattenText(text, sep) : flattenText(text, sep);
      return JSON.stringify(result, null, 2);
    },
  });
}
