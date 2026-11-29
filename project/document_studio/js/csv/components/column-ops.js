import { createToolView } from '../../components/tool-view.js';
import { splitColumnText, mergeColumnsText } from '../tools/column-ops.js';

export function createColumnOpsView() {
  return createToolView({
    id: 'csv-column-ops',
    title: 'CSV Column Splitter / Merger',
    description: 'Splits one column into several by a separator, or merges several columns into one.',
    inputs: [
      { name: 'text', label: 'CSV text', type: 'textarea', rows: 10 },
      {
        name: 'mode',
        label: 'Operation',
        type: 'select',
        options: [
          { value: 'split', label: 'Split a column' },
          { value: 'merge', label: 'Merge columns' },
        ],
        default: 'split',
      },
      { name: 'columns', label: 'Column name (split) or names, comma-separated (merge)', type: 'text', default: '' },
      { name: 'separator', label: 'Separator', type: 'text', default: ' ' },
      { name: 'newNames', label: 'New name(s), comma-separated (optional for split, required for merge)', type: 'text', default: '' },
    ],
    run: ({ text, mode, columns, separator, newNames }) => {
      if (!columns) throw new Error('Enter the column name(s).');
      if (!separator) throw new Error('Enter a separator.');
      const names = newNames ? newNames.split(',').map((n) => n.trim()).filter(Boolean) : [];
      if (mode === 'merge') {
        const cols = columns.split(',').map((c) => c.trim()).filter(Boolean);
        if (!names[0]) throw new Error('Enter a new column name for the merged result.');
        return mergeColumnsText(text, cols, separator, names[0]);
      }
      return splitColumnText(text, columns.trim(), separator, names);
    },
  });
}
