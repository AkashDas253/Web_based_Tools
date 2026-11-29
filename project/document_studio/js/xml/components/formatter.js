import { createToolView } from '../../components/tool-view.js';
import { formatXml } from '../tools/format.js';

export function createFormatterView() {
  return createToolView({
    id: 'xml-formatter',
    title: 'XML Formatter / Beautifier',
    description: 'Re-indents XML. Original formatting whitespace is discarded and recomputed, so mixed-content text is preserved but inter-tag indentation is not.',
    inputs: [
      { name: 'text', label: 'XML text', type: 'textarea', rows: 12 },
      { name: 'indent', label: 'Indent size', type: 'number', default: 2 },
    ],
    run: ({ text, indent }) => formatXml(text, indent === null ? 2 : indent),
  });
}
