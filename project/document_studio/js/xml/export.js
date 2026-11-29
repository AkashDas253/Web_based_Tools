import { createXmlEditor } from './components/editor.js';
import { createValidatorView } from './components/validator.js';
import { createFormatterView } from './components/formatter.js';
import { createMinifierView } from './components/minifier.js';
import { createTreeViewerView } from './components/tree-viewer.js';
import { createPathQueryView } from './components/path-query.js';
import { createNamespaceCheckerView } from './components/namespace-checker.js';
import { createDiffView } from './components/diff.js';
import { createToJsonView } from './components/to-json.js';
import { createToCsvView } from './components/to-csv.js';
import { createBulkFormatView } from './components/bulk-format.js';
import { createBulkValidateView } from './components/bulk-validate.js';
import { createBulkNamespaceCheckView } from './components/bulk-namespace-check.js';

export const components = [
  {
    id: 'xml-editor',
    title: 'XML Editor',
    group: 'XML — Editor',
    summary: 'Edit XML with live well-formedness checking, beautify/minify.',
    component: createXmlEditor(),
  },
  {
    id: 'xml-validator',
    title: 'XML Validator',
    group: 'XML — Standalone',
    summary: 'Check XML well-formedness with line/column detail.',
    component: createValidatorView(),
  },
  {
    id: 'xml-formatter',
    title: 'XML Formatter / Beautifier',
    group: 'XML — Standalone',
    summary: 'Re-indent XML with a configurable indent size.',
    component: createFormatterView(),
  },
  {
    id: 'xml-minifier',
    title: 'XML Minifier',
    group: 'XML — Standalone',
    summary: 'Strip formatting whitespace into a compact single line.',
    component: createMinifierView(),
  },
  {
    id: 'xml-tree-viewer',
    title: 'XML Tree Viewer',
    group: 'XML — Standalone',
    summary: 'Inspect XML as an interactive, collapsible tree.',
    component: createTreeViewerView(),
  },
  {
    id: 'xml-path-query',
    title: 'XML XPath Query',
    group: 'XML — Standalone',
    summary: 'Extract a value by a simple path expression.',
    component: createPathQueryView(),
  },
  {
    id: 'xml-namespace-checker',
    title: 'XML Namespace Checker',
    group: 'XML — Standalone',
    summary: 'Verify every namespace prefix used is declared.',
    component: createNamespaceCheckerView(),
  },
  {
    id: 'xml-diff',
    title: 'XML Diff',
    group: 'XML — Standalone',
    summary: 'Compare two XML documents by path.',
    component: createDiffView(),
  },
  {
    id: 'xml-to-json',
    title: 'XML to JSON',
    group: 'XML — Converters',
    summary: 'Convert XML to JSON, single or bulk.',
    component: createToJsonView(),
  },
  {
    id: 'xml-to-csv',
    title: 'XML to CSV',
    group: 'XML — Converters',
    summary: 'Convert simple tabular XML to CSV, single or bulk.',
    component: createToCsvView(),
  },
  {
    id: 'xml-bulk-format',
    title: 'Bulk XML Format',
    group: 'XML — Bulk Operations',
    summary: 'Beautify or minify many XML files at once.',
    component: createBulkFormatView(),
  },
  {
    id: 'xml-bulk-validate',
    title: 'Bulk XML Validate',
    group: 'XML — Bulk Operations',
    summary: 'Check well-formedness of many XML files at once.',
    component: createBulkValidateView(),
  },
  {
    id: 'xml-bulk-namespace-check',
    title: 'Bulk XML Namespace Check',
    group: 'XML — Bulk Operations',
    summary: 'Check namespace prefixes across many XML files at once.',
    component: createBulkNamespaceCheckView(),
  },
];
