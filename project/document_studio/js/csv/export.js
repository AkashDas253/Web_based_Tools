import { createCsvEditor } from './components/editor.js';
import { createValidatorView } from './components/validator.js';
import { createSorterView } from './components/sorter.js';
import { createFilterView } from './components/filter.js';
import { createDeduplicatorView } from './components/deduplicator.js';
import { createColumnOpsView } from './components/column-ops.js';
import { createStatsView } from './components/stats.js';
import { createDelimiterView } from './components/delimiter.js';
import { createToJsonView } from './components/to-json.js';
import { createToXmlView } from './components/to-xml.js';
import { createToHtmlView } from './components/to-html.js';
import { createBulkValidateView } from './components/bulk-validate.js';
import { createBulkMergeView } from './components/bulk-merge.js';
import { createBulkDedupeView } from './components/bulk-dedupe.js';
import { createBulkColumnStripView } from './components/bulk-column-strip.js';

export const components = [
  {
    id: 'csv-editor',
    title: 'CSV Editor',
    group: 'CSV — Editor',
    summary: 'Edit CSV as a grid, add/remove rows and columns, or edit raw text.',
    component: createCsvEditor(),
  },
  {
    id: 'csv-validator',
    title: 'CSV Validator',
    group: 'CSV — Standalone',
    summary: 'Check that every row matches the header column count.',
    component: createValidatorView(),
  },
  {
    id: 'csv-sorter',
    title: 'CSV Sorter',
    group: 'CSV — Standalone',
    summary: 'Sort rows by a column, numeric-aware.',
    component: createSorterView(),
  },
  {
    id: 'csv-filter',
    title: 'CSV Filter',
    group: 'CSV — Standalone',
    summary: 'Keep rows matching a value, substring, prefix, or regex.',
    component: createFilterView(),
  },
  {
    id: 'csv-deduplicator',
    title: 'CSV De-duplicator',
    group: 'CSV — Standalone',
    summary: 'Remove duplicate rows, by whole row or key columns.',
    component: createDeduplicatorView(),
  },
  {
    id: 'csv-column-ops',
    title: 'CSV Column Splitter / Merger',
    group: 'CSV — Standalone',
    summary: 'Split one column into several, or merge several into one.',
    component: createColumnOpsView(),
  },
  {
    id: 'csv-stats',
    title: 'CSV Stats Summary',
    group: 'CSV — Standalone',
    summary: 'Row/column counts and per-column distinct/blank/numeric stats.',
    component: createStatsView(),
  },
  {
    id: 'csv-delimiter',
    title: 'CSV Delimiter Switcher',
    group: 'CSV — Standalone',
    summary: 'Switch between comma, tab, semicolon, and pipe delimiters.',
    component: createDelimiterView(),
  },
  {
    id: 'csv-to-json',
    title: 'CSV to JSON',
    group: 'CSV — Converters',
    summary: 'Convert CSV rows to a JSON array of objects, single or bulk.',
    component: createToJsonView(),
  },
  {
    id: 'csv-to-xml',
    title: 'CSV to XML',
    group: 'CSV — Converters',
    summary: 'Convert CSV rows to XML, single or bulk.',
    component: createToXmlView(),
  },
  {
    id: 'csv-to-html',
    title: 'CSV to HTML Table',
    group: 'CSV — Converters',
    summary: 'Convert CSV to an HTML table, single or bulk.',
    component: createToHtmlView(),
  },
  {
    id: 'csv-bulk-validate',
    title: 'Bulk CSV Validate',
    group: 'CSV — Bulk Operations',
    summary: 'Validate many CSV files at once.',
    component: createBulkValidateView(),
  },
  {
    id: 'csv-bulk-merge',
    title: 'Bulk CSV Merge',
    group: 'CSV — Bulk Operations',
    summary: 'Combine many CSV files with matching columns into one.',
    component: createBulkMergeView(),
  },
  {
    id: 'csv-bulk-dedupe',
    title: 'Bulk CSV De-duplicate',
    group: 'CSV — Bulk Operations',
    summary: 'De-duplicate rows in many CSV files at once.',
    component: createBulkDedupeView(),
  },
  {
    id: 'csv-bulk-column-strip',
    title: 'Bulk CSV Column Strip',
    group: 'CSV — Bulk Operations',
    summary: 'Remove named column(s) from many CSV files at once.',
    component: createBulkColumnStripView(),
  },
];
