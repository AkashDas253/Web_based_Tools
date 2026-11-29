import { createHtmlEditor } from './components/editor.js';
import { createValidatorView } from './components/validator.js';
import { createFormatterView } from './components/formatter.js';
import { createMinifierView } from './components/minifier.js';
import { createSanitizerView } from './components/sanitizer.js';
import { createExtractTextView } from './components/extract-text.js';
import { createEntityView } from './components/entity.js';
import { createExtractTablesView } from './components/extract-tables.js';
import { createExtractLinksView } from './components/extract-links.js';
import { createDiffView } from './components/diff.js';
import { createToMarkdownView } from './components/to-markdown.js';
import { createToPlainTextView } from './components/to-plain-text.js';
import { createBulkMinifyView } from './components/bulk-minify.js';
import { createBulkSanitizeView } from './components/bulk-sanitize.js';
import { createBulkValidateView } from './components/bulk-validate.js';

export const components = [
  {
    id: 'html-editor',
    title: 'HTML Editor',
    group: 'HTML — Editor',
    summary: 'Edit HTML with a live sandboxed preview and tag-balance checking.',
    component: createHtmlEditor(),
  },
  {
    id: 'html-validator',
    title: 'HTML Validator',
    group: 'HTML — Standalone',
    summary: 'Check tag balance (unclosed/mismatched/stray tags).',
    component: createValidatorView(),
  },
  {
    id: 'html-formatter',
    title: 'HTML Formatter / Beautifier',
    group: 'HTML — Standalone',
    summary: 'Re-indent HTML with a configurable indent size.',
    component: createFormatterView(),
  },
  {
    id: 'html-minifier',
    title: 'HTML Minifier',
    group: 'HTML — Standalone',
    summary: 'Strip formatting whitespace into compact output.',
    component: createMinifierView(),
  },
  {
    id: 'html-sanitizer',
    title: 'HTML Sanitizer',
    group: 'HTML — Standalone',
    summary: 'Strip scripts/dangerous tags and event-handler attributes.',
    component: createSanitizerView(),
  },
  {
    id: 'html-extract-text',
    title: 'HTML Plain-Text Extractor',
    group: 'HTML — Standalone',
    summary: 'Strip tags, keep readable text with line breaks.',
    component: createExtractTextView(),
  },
  {
    id: 'html-entity',
    title: 'HTML Entity Encoder / Decoder',
    group: 'HTML — Standalone',
    summary: 'Encode or decode HTML character entities.',
    component: createEntityView(),
  },
  {
    id: 'html-extract-tables',
    title: 'HTML Table Extractor',
    group: 'HTML — Standalone',
    summary: 'Extract every <table> as CSV or JSON.',
    component: createExtractTablesView(),
  },
  {
    id: 'html-extract-links',
    title: 'HTML Link Extractor',
    group: 'HTML — Standalone',
    summary: 'List every link and image found.',
    component: createExtractLinksView(),
  },
  {
    id: 'html-diff',
    title: 'HTML Diff',
    group: 'HTML — Standalone',
    summary: 'Compare two HTML documents by position.',
    component: createDiffView(),
  },
  {
    id: 'html-to-markdown',
    title: 'HTML to Markdown',
    group: 'HTML — Converters',
    summary: 'Convert HTML to Markdown, single or bulk.',
    component: createToMarkdownView(),
  },
  {
    id: 'html-to-plain-text',
    title: 'HTML to Plain Text',
    group: 'HTML — Converters',
    summary: 'Strip tags to readable text, single or bulk.',
    component: createToPlainTextView(),
  },
  {
    id: 'html-bulk-minify',
    title: 'Bulk HTML Minify',
    group: 'HTML — Bulk Operations',
    summary: 'Minify or beautify many HTML files at once.',
    component: createBulkMinifyView(),
  },
  {
    id: 'html-bulk-sanitize',
    title: 'Bulk HTML Sanitize',
    group: 'HTML — Bulk Operations',
    summary: 'Sanitize many HTML files at once.',
    component: createBulkSanitizeView(),
  },
  {
    id: 'html-bulk-validate',
    title: 'Bulk HTML Validate',
    group: 'HTML — Bulk Operations',
    summary: 'Check tag balance across many files at once.',
    component: createBulkValidateView(),
  },
];
