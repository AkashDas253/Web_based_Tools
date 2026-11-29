import { createToolView } from '../../components/tool-view.js';
import { diffJsonText, formatDiff } from '../tools/diff.js';

export function createDiffView() {
  return createToolView({
    id: 'json-diff',
    title: 'JSON Diff',
    description: 'Compares two JSON documents and lists added, removed and changed values by path.',
    inputs: [
      { name: 'a', label: 'First JSON', type: 'textarea', rows: 10 },
      { name: 'b', label: 'Second JSON', type: 'textarea', rows: 10 },
    ],
    run: ({ a, b }) => {
      if (!a || !b) throw new Error('Provide both documents to compare.');
      const changes = diffJsonText(a, b);
      return formatDiff(changes);
    },
  });
}
