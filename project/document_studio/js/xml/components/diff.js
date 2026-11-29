import { createToolView } from '../../components/tool-view.js';
import { diffXmlText, formatXmlDiff } from '../tools/diff.js';

export function createDiffView() {
  return createToolView({
    id: 'xml-diff',
    title: 'XML Diff',
    description: 'Compares two XML documents and lists added, removed and changed attributes/elements/text by path.',
    inputs: [
      { name: 'a', label: 'First XML', type: 'textarea', rows: 10 },
      { name: 'b', label: 'Second XML', type: 'textarea', rows: 10 },
    ],
    run: ({ a, b }) => {
      if (!a || !b) throw new Error('Provide both documents to compare.');
      return formatXmlDiff(diffXmlText(a, b));
    },
  });
}
