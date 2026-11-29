import { createToolView } from '../../components/tool-view.js';
import { extractLinksText } from '../tools/extract-links.js';

export function createExtractLinksView() {
  return createToolView({
    id: 'html-extract-links',
    title: 'HTML Link Extractor',
    description: 'Lists every <a href> and <img src> found, with their link text or alt text.',
    inputs: [
      { name: 'text', label: 'HTML text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => extractLinksText(text),
  });
}
