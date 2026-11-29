import { createToolView } from '../../components/tool-view.js';
import { switchDelimiter, DELIMITERS } from '../tools/delimiter.js';

const OPTIONS = [
  { value: 'comma', label: 'Comma (,)' },
  { value: 'tab', label: 'Tab' },
  { value: 'semicolon', label: 'Semicolon (;)' },
  { value: 'pipe', label: 'Pipe (|)' },
];

export function createDelimiterView() {
  return createToolView({
    id: 'csv-delimiter',
    title: 'CSV Delimiter Switcher',
    description: 'Re-parses CSV with one delimiter and re-serializes it with another.',
    inputs: [
      { name: 'text', label: 'CSV text', type: 'textarea', rows: 10 },
      { name: 'from', label: 'From delimiter', type: 'select', options: OPTIONS, default: 'comma' },
      { name: 'to', label: 'To delimiter', type: 'select', options: OPTIONS, default: 'tab' },
    ],
    run: ({ text, from, to }) => switchDelimiter(text, DELIMITERS[from], DELIMITERS[to]),
  });
}
