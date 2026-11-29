import { createToolView } from '../../components/tool-view.js';
import { extractText } from '../tools/extract-text.js';

export function createExtractTextView() {
  return createToolView({
    id: 'html-extract-text',
    title: 'HTML Plain-Text Extractor',
    description: 'Strips all tags and returns readable text, preserving paragraph/line breaks from block-level elements and <br>.',
    inputs: [
      { name: 'text', label: 'HTML text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => extractText(text),
  });
}
