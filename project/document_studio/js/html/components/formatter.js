import { createToolView } from '../../components/tool-view.js';
import { formatHtml } from '../tools/format.js';

export function createFormatterView() {
  return createToolView({
    id: 'html-formatter',
    title: 'HTML Formatter / Beautifier',
    description: 'Re-indents HTML. Original formatting whitespace is discarded and recomputed from structure.',
    inputs: [
      { name: 'text', label: 'HTML text', type: 'textarea', rows: 12 },
      { name: 'indent', label: 'Indent size', type: 'number', default: 2 },
    ],
    run: ({ text, indent }) => formatHtml(text, indent === null ? 2 : indent),
  });
}
