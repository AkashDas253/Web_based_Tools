import { createToolView } from '../../components/tool-view.js';
import { filterCsvText } from '../tools/filter.js';

export function createFilterView() {
  return createToolView({
    id: 'csv-filter',
    title: 'CSV Filter',
    description: 'Keeps only rows where a column matches a value, substring, prefix, or regular expression.',
    inputs: [
      { name: 'text', label: 'CSV text', type: 'textarea', rows: 10 },
      { name: 'column', label: 'Column name', type: 'text', default: '' },
      {
        name: 'operator',
        label: 'Match type',
        type: 'select',
        options: [
          { value: 'equals', label: 'Equals' },
          { value: 'contains', label: 'Contains' },
          { value: 'startsWith', label: 'Starts with' },
          { value: 'regex', label: 'Regular expression' },
        ],
        default: 'equals',
      },
      { name: 'value', label: 'Value', type: 'text', default: '' },
    ],
    run: ({ text, column, operator, value }) => {
      if (!column) throw new Error('Enter the column name to filter on.');
      return filterCsvText(text, column, operator, value);
    },
  });
}
