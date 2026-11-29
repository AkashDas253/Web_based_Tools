import { createToolView } from '../../components/tool-view.js';
import { sortCsvText } from '../tools/sort.js';

export function createSorterView() {
  return createToolView({
    id: 'csv-sorter',
    title: 'CSV Sorter',
    description: 'Sorts rows by a column, numeric-aware when every value in the column is numeric.',
    inputs: [
      { name: 'text', label: 'CSV text', type: 'textarea', rows: 10 },
      { name: 'column', label: 'Column name', type: 'text', default: '' },
      {
        name: 'order',
        label: 'Order',
        type: 'select',
        options: [
          { value: 'asc', label: 'Ascending' },
          { value: 'desc', label: 'Descending' },
        ],
        default: 'asc',
      },
    ],
    run: ({ text, column, order }) => {
      if (!column) throw new Error('Enter the column name to sort by.');
      return sortCsvText(text, column, order);
    },
  });
}
