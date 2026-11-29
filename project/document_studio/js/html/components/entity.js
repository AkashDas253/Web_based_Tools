import { createToolView } from '../../components/tool-view.js';
import { encodeEntities, decodeEntities } from '../tools/entity.js';

export function createEntityView() {
  return createToolView({
    id: 'html-entity',
    title: 'HTML Entity Encoder / Decoder',
    description: 'Encodes & < > " \' to their entity form, or decodes named and numeric character references back to text.',
    inputs: [
      { name: 'text', label: 'Text', type: 'textarea', rows: 8 },
      {
        name: 'mode',
        label: 'Direction',
        type: 'select',
        options: [
          { value: 'encode', label: 'Encode' },
          { value: 'decode', label: 'Decode' },
        ],
        default: 'encode',
      },
    ],
    run: ({ text, mode }) => (mode === 'decode' ? decodeEntities(text) : encodeEntities(text)),
  });
}
