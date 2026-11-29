import { createToolView } from '../../components/tool-view.js';
import { escapeJsonString, unescapeJsonString } from '../tools/escape.js';

export function createEscapeView() {
  return createToolView({
    id: 'json-escape',
    title: 'JSON String Escape / Unescape',
    description: 'Escapes a string for use as a JSON string value, or decodes a JSON-escaped string back to plain text.',
    inputs: [
      { name: 'text', label: 'Text', type: 'textarea', rows: 8 },
      {
        name: 'mode',
        label: 'Direction',
        type: 'select',
        options: [
          { value: 'escape', label: 'Escape' },
          { value: 'unescape', label: 'Unescape' },
        ],
        default: 'escape',
      },
    ],
    run: ({ text, mode }) => (mode === 'unescape' ? unescapeJsonString(text) : escapeJsonString(text)),
  });
}
