import { createToolView } from '../../components/tool-view.js';
import { extractTablesText } from '../tools/extract-tables.js';

export function createExtractTablesView() {
  return createToolView({
    id: 'html-extract-tables',
    title: 'HTML Table Extractor',
    description: 'Finds every <table> and extracts its rows/cells as CSV or JSON. Rowspan/colspan are not expanded.',
    inputs: [
      { name: 'text', label: 'HTML text', type: 'textarea', rows: 12 },
      {
        name: 'format',
        label: 'Output format',
        type: 'select',
        options: [
          { value: 'csv', label: 'CSV' },
          { value: 'json', label: 'JSON' },
        ],
        default: 'csv',
      },
    ],
    run: ({ text, format }) => extractTablesText(text, format),
  });
}
