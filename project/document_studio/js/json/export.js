import { createJsonEditor } from './components/editor.js';
import { createValidatorView } from './components/validator.js';
import { createDiffView } from './components/diff.js';
import { createFlattenerView } from './components/flattener.js';
import { createKeySorterView } from './components/key-sorter.js';
import { createEscapeView } from './components/escape.js';
import { createPathQueryView } from './components/path-query.js';
import { createToCsvView } from './components/to-csv.js';
import { createToXmlView } from './components/to-xml.js';
import { createToHtmlView } from './components/to-html.js';
import { createBulkFormatView } from './components/bulk-format.js';
import { createBulkValidateView } from './components/bulk-validate.js';
import { createBulkKeyRenameView } from './components/bulk-key-rename.js';

export const components = [
  {
    id: 'json-editor',
    title: 'JSON Editor',
    group: 'JSON — Editor',
    summary: 'Edit JSON with live validation and a tree view.',
    component: createJsonEditor(),
  },
  {
    id: 'json-validator',
    title: 'JSON Validator',
    group: 'JSON — Standalone',
    summary: 'Check JSON for syntax errors with line/column detail.',
    component: createValidatorView(),
  },
  {
    id: 'json-diff',
    title: 'JSON Diff',
    group: 'JSON — Standalone',
    summary: 'Compare two JSON documents by path.',
    component: createDiffView(),
  },
  {
    id: 'json-flattener',
    title: 'JSON Flattener / Unflattener',
    group: 'JSON — Standalone',
    summary: 'Flatten nested JSON to dot notation, or expand it back.',
    component: createFlattenerView(),
  },
  {
    id: 'json-key-sorter',
    title: 'JSON Key Sorter',
    group: 'JSON — Standalone',
    summary: 'Sort object keys recursively.',
    component: createKeySorterView(),
  },
  {
    id: 'json-escape',
    title: 'JSON String Escape / Unescape',
    group: 'JSON — Standalone',
    summary: 'Escape or decode a JSON string literal.',
    component: createEscapeView(),
  },
  {
    id: 'json-path-query',
    title: 'JSON Path Query',
    group: 'JSON — Standalone',
    summary: 'Extract a value by a simple path expression.',
    component: createPathQueryView(),
  },
  {
    id: 'json-to-csv',
    title: 'JSON to CSV',
    group: 'JSON — Converters',
    summary: 'Convert a JSON array of objects to CSV, single or bulk.',
    component: createToCsvView(),
  },
  {
    id: 'json-to-xml',
    title: 'JSON to XML',
    group: 'JSON — Converters',
    summary: 'Convert JSON to XML, single or bulk.',
    component: createToXmlView(),
  },
  {
    id: 'json-to-html',
    title: 'JSON to HTML Table',
    group: 'JSON — Converters',
    summary: 'Convert a JSON array of objects to an HTML table, single or bulk.',
    component: createToHtmlView(),
  },
  {
    id: 'json-bulk-format',
    title: 'Bulk JSON Format / Minify',
    group: 'JSON — Bulk Operations',
    summary: 'Beautify or minify many JSON files at once.',
    component: createBulkFormatView(),
  },
  {
    id: 'json-bulk-validate',
    title: 'Bulk JSON Validate',
    group: 'JSON — Bulk Operations',
    summary: 'Validate many JSON files at once.',
    component: createBulkValidateView(),
  },
  {
    id: 'json-bulk-key-rename',
    title: 'Bulk JSON Key Rename',
    group: 'JSON — Bulk Operations',
    summary: 'Rename a key across many JSON files at once.',
    component: createBulkKeyRenameView(),
  },
];
