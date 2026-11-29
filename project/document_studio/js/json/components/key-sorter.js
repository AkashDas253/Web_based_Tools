import { createToolView } from '../../components/tool-view.js';
import { sortKeysText } from '../tools/key-sort.js';

export function createKeySorterView() {
  return createToolView({
    id: 'json-key-sorter',
    title: 'JSON Key Sorter',
    description: 'Sorts object keys recursively, alphabetically ascending or descending.',
    inputs: [
      { name: 'text', label: 'JSON text', type: 'textarea', rows: 12 },
      {
        name: 'order',
        label: 'Order',
        type: 'select',
        options: [
          { value: 'asc', label: 'Ascending (A-Z)' },
          { value: 'desc', label: 'Descending (Z-A)' },
        ],
        default: 'asc',
      },
    ],
    run: ({ text, order }) => sortKeysText(text, order, 2),
  });
}
