import { createToolView } from '../../components/tool-view.js';
import { minifyHtml } from '../tools/minify.js';

export function createMinifierView() {
  return createToolView({
    id: 'html-minifier',
    title: 'HTML Minifier',
    description: 'Removes inter-tag formatting whitespace and produces compact single-line output.',
    inputs: [
      { name: 'text', label: 'HTML text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => minifyHtml(text),
  });
}
