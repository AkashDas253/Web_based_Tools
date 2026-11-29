import { createToolView } from '../../components/tool-view.js';
import { diffHtmlText, formatHtmlDiff } from '../tools/diff.js';

export function createDiffView() {
  return createToolView({
    id: 'html-diff',
    title: 'HTML Diff',
    description: 'Compares two HTML documents and lists added, removed and changed attributes/elements/text by position.',
    inputs: [
      { name: 'a', label: 'First HTML', type: 'textarea', rows: 10 },
      { name: 'b', label: 'Second HTML', type: 'textarea', rows: 10 },
    ],
    run: ({ a, b }) => {
      if (!a || !b) throw new Error('Provide both documents to compare.');
      return formatHtmlDiff(diffHtmlText(a, b));
    },
  });
}
