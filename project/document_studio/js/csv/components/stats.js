import { createToolView } from '../../components/tool-view.js';
import { statsCsvText } from '../tools/stats.js';

export function createStatsView() {
  return createToolView({
    id: 'csv-stats',
    title: 'CSV Stats Summary',
    description: 'Shows row/column counts and, per column, distinct and blank counts, plus min/max/average for numeric columns.',
    inputs: [
      { name: 'text', label: 'CSV text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => statsCsvText(text),
  });
}
