import { createToolView } from '../../components/tool-view.js';
import { minifyXml } from '../tools/minify.js';

export function createMinifierView() {
  return createToolView({
    id: 'xml-minifier',
    title: 'XML Minifier',
    description: 'Removes inter-tag formatting whitespace and produces a single compact line.',
    inputs: [
      { name: 'text', label: 'XML text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => minifyXml(text),
  });
}
