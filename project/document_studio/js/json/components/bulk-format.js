import { createBulkView } from '../../components/bulk-view.js';
import { bulkFormat, summarizeBulkResults } from '../tools/bulk-format.js';

export function createBulkFormatView() {
  return createBulkView({
    id: 'json-bulk-format',
    title: 'Bulk JSON Format / Minify',
    description: 'Beautifies or minifies multiple JSON files at once.',
    fileAccept: '.json,application/json',
    extraInputs: [
      {
        name: 'mode',
        label: 'Mode',
        type: 'select',
        options: [
          { value: 'beautify', label: 'Beautify' },
          { value: 'minify', label: 'Minify' },
        ],
        default: 'beautify',
      },
    ],
    run: (files, { mode }) => {
      const results = bulkFormat(files, mode, 2);
      const body = results
        .map((r) => (r.ok ? `--- ${r.name} ---\n${r.output}` : `--- ${r.name} ---\nError: ${r.error}`))
        .join('\n\n');
      return `${summarizeBulkResults(results)}\n\n${body}`;
    },
  });
}
