# Document Studio

A browser-based collection of document editors, converters, and utilities for working with **JSON, CSV, XML, HTML, PDF, and Markdown**.

Document Studio is designed to run primarily in the browser. It uses native browser capabilities and JavaScript wherever practical, with vendored libraries for functionality that benefits from established third-party tools.

There is no application backend, and document processing happens locally in the browser.

## Features

- **Document editors** with live validation and interactive views.
- **Standalone tools** for common document operations such as validation, formatting, sorting, filtering, querying, and comparison.
- **Document converters** organized under their source document type.
- **Bulk operations** for applying supported operations to multiple files.
- **PDF tools** for viewing, extracting information, editing metadata, merging, splitting, and adding marks.
- **Markdown editor** with preview, mathematical expressions, diagrams, and code highlighting.
- Light and dark themes.
- Responsive layout.
- Local state persistence.
- Import and export of saved application state.
- No application build step.
- Can be hosted on a static web server or GitHub Pages.

## Supported Document Types and Tools

The tools are organized by document type. Each table lists the tool, its category, what it does, and any external dependencies.

### JSON

| Tool | Group | Capabilities | Dependencies |
|---|---|---|---|
| JSON Editor | Editor | Live validation, interactive collapsible tree view, beautify/minify | None |
| JSON Validator | Standalone | Syntax validation with line/column when available | None |
| JSON Diff | Standalone | Structural diff between two JSON documents by path | None |
| JSON Flattener / Unflattener | Standalone | Nested JSON ↔ dot-notation keys, configurable separator | None |
| JSON Key Sorter | Standalone | Recursive key sort, ascending or descending | None |
| JSON String Escape / Unescape | Standalone | Escape/decode a JSON string literal | None |
| JSON Path Query | Standalone | Extract a value by a simple dot/bracket path (no wildcards) | None |
| JSON to CSV | Converter | Array of objects → CSV; single file or bulk | None |
| JSON to XML | Converter | JSON → XML with nested structure; single file or bulk | None |
| JSON to HTML Table | Converter | Array of objects → HTML `<table>`; single file or bulk | None |
| Bulk JSON Format / Minify | Bulk Operation | Beautify or minify many JSON files at once | None |
| Bulk JSON Validate | Bulk Operation | Validate many JSON files at once, pass/fail per file | None |
| Bulk JSON Key Rename | Bulk Operation | Rename a key (including nested) across many files | None |

### CSV

| Tool | Group | Capabilities | Dependencies |
|---|---|---|---|
| CSV Editor | Editor | Editable grid (add/remove rows and columns) with a synced raw-text view and live validation | None |
| CSV Validator | Standalone | Checks every row matches the header's column count | None |
| CSV Sorter | Standalone | Sort rows by a column, numeric-aware | None |
| CSV Filter | Standalone | Keep rows matching equals/contains/starts-with/regex | None |
| CSV De-duplicator | Standalone | Remove duplicate rows, whole-row or by key columns | None |
| CSV Column Splitter / Merger | Standalone | Split one column by a separator, or merge several into one | None |
| CSV Stats Summary | Standalone | Row/column counts; per-column distinct/blank counts and numeric min/max/avg | None |
| CSV Delimiter Switcher | Standalone | Re-parse with one delimiter (comma/tab/semicolon/pipe), re-serialize with another | None |
| CSV to JSON | Converter | Rows to JSON array of objects; single file or bulk | None |
| CSV to XML | Converter | Rows to XML (rows/row elements); single file or bulk | None |
| CSV to HTML Table | Converter | Rows to HTML table; single file or bulk | None |
| Bulk CSV Validate | Bulk Operation | Validate many CSV files at once, pass/fail per file | None |
| Bulk CSV Merge | Bulk Operation | Combine many files sharing the same columns into one CSV | None |
| Bulk CSV De-duplicate | Bulk Operation | De-duplicate rows in many files at once, independently | None |
| Bulk CSV Column Strip | Bulk Operation | Remove named column(s) from many files at once | None |

### XML

| Tool | Group | Capabilities | Dependencies |
|---|---|---|---|
| XML Editor | Editor | Live well-formedness checking, beautify/minify | None |
| XML Validator | Standalone | Well-formedness check with line/column detail | None |
| XML Formatter / Beautifier | Standalone | Re-indent with a configurable indent size | None |
| XML Minifier | Standalone | Strip formatting whitespace to a single compact line | None |
| XML Tree Viewer | Standalone | Interactive, collapsible tree view of parsed XML | None |
| XML XPath Query | Standalone | Extract a value by a simple path (names, [n] index, trailing @attr) | None |
| XML Namespace Checker | Standalone | Verify every namespace prefix used is declared in scope | None |
| XML Diff | Standalone | Compare two XML documents by path (attributes, elements, text) | None |
| XML to JSON | Converter | Attributes to "@name" keys, repeated children to arrays; single file or bulk | None |
| XML to CSV | Converter | Simple flat tabular XML only (root/row/fields, no nesting); single file or bulk | None |
| Bulk XML Format | Bulk Operation | Beautify or minify many XML files at once | None |
| Bulk XML Validate | Bulk Operation | Check well-formedness of many files at once | None |
| Bulk XML Namespace Check | Bulk Operation | Check namespace prefixes across many files at once | None |

### HTML

| Tool | Group | Capabilities | Dependencies |
|---|---|---|---|
| HTML Editor | Editor | Source edit with a live sandboxed preview (scripts disabled) and tag-balance checking | None |
| HTML Validator | Standalone | Tag-balance check (unclosed/mismatched/stray tags), not full HTML5 validity | None |
| HTML Formatter / Beautifier | Standalone | Re-indent with a configurable indent size | None |
| HTML Minifier | Standalone | Strip formatting whitespace to compact output | None |
| HTML Sanitizer | Standalone | Strip script/style/iframe/object/embed/base, event-handler attrs, javascript: URLs | None |
| HTML Plain-Text Extractor | Standalone | Strip tags, keep readable text with block-level line breaks | None |
| HTML Entity Encoder / Decoder | Standalone | Encode the five core characters or decode named/numeric entities | None |
| HTML Table Extractor | Standalone | Extract every `<table>` as CSV or JSON (no rowspan/colspan expansion) | None |
| HTML Link Extractor | Standalone | List every `<a href>` and `<img src>` with their text/alt | None |
| HTML Diff | Standalone | Compare two documents by position (attributes, elements, text) | None |
| HTML to Markdown | Converter | Headings, paragraphs, bold/italic/code/links/images, lists, blockquotes, code blocks, tables; single file or bulk | None |
| HTML to Plain Text | Converter | Strip tags to readable text; single file or bulk | None |
| Bulk HTML Minify | Bulk Operation | Minify or beautify many files at once | None |
| Bulk HTML Sanitize | Bulk Operation | Sanitize many files at once | None |
| Bulk HTML Validate | Bulk Operation | Check tag balance across many files at once | None |

### PDF

| Tool | Group | Capabilities | Dependencies |
|---|---|---|---|
| PDF Editor | Editor | View pages; select text to Highlight/Underline/Strikethrough; draw Rectangle/Ellipse/Line/Arrow/Whiteout; place Text Notes; Undo; download the result. Marks are flattened into the page, not separate removable PDF annotation objects | pdfjs-dist, pdf-lib |
| PDF Text Extractor | Standalone | Extract all text from a PDF | pdfjs-dist |
| PDF Metadata Viewer / Editor | Standalone | View and edit title/author/subject/keywords, download the updated file | pdf-lib |
| PDF Form-Field Extractor | Standalone | Extract fillable AcroForm fields (name, type, value) as JSON | pdf-lib |
| PDF Merger | Bulk/Extra | Combine two or more PDFs into one, in selection order | pdf-lib |
| PDF Splitter | Bulk/Extra | Extract page ranges into separate downloadable files (one per comma-separated segment) | pdf-lib |

### Markdown

| Tool | Group | Capabilities | Dependencies |
|---|---|---|---|
| Markdown Editor | Editor | Live sanitized preview; GFM (tables, etc.); inline/block math via KaTeX; Mermaid diagrams; code syntax highlighting; formatting toolbar (bold/italic/heading/link/code/quote/list/numbered list/math/mermaid); copy HTML/Markdown; download `.md` or self-contained `.html` (CSS/fonts inlined) | marked, DOMPurify, KaTeX, Mermaid, highlight.js |

**Current scope:** JSON, CSV, XML, HTML, and PDF have their respective editor/tool sets. Markdown currently provides the editor only; its standalone, converter, and bulk-tool sets have not yet been implemented.

## Getting Started

Document Studio has no application build step.

It must be served over HTTP or HTTPS. Opening `index.html` directly using `file://` will not work because the application uses JavaScript ES modules.

### Requirements

- A modern browser with ES module support.
- A local static web server for development.
- Vendored dependencies installed for PDF and Markdown functionality.

### Run locally

If you are in the repository's parent directory:

```bash
cd document_studio
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

If you are already inside the `document_studio` directory, run only:

```bash
python3 -m http.server 8000
```

On Windows PowerShell:

```powershell
cd document_studio
python -m http.server 8000
```

The folder can also be hosted on GitHub Pages or another static hosting service.

## Vendored Dependencies

JSON, CSV, XML, and HTML are implemented without external libraries.

PDF and Markdown use seven vendored libraries in total. These libraries are loaded locally from the `vendor/` directory. They are not loaded from a CDN at runtime.

| Library | Version | License | Used by |
|---|---|---|---|
| pdfjs-dist | 6.5.438 | Apache-2.0 | PDF Editor, PDF Text Extractor |
| pdf-lib | 1.17.1 | MIT | PDF Editor (save), Metadata Editor, Form-Field Extractor, Merger, Splitter |
| marked | 18.2.1 | MIT | Markdown Editor (Markdown → HTML) |
| DOMPurify | 3.4.18 | Apache-2.0 / MPL-2.0 | Markdown Editor (sanitizing rendered HTML) |
| KaTeX | 0.19.1 | MIT | Markdown Editor (math rendering) |
| Mermaid | 12.3.0 | MIT | Markdown Editor (diagrams) |
| highlight.js | 11.12.0 (via `@highlightjs/cdn-assets`) | BSD-3-Clause | Markdown Editor (code highlighting) |

The libraries are installed by downloading their official npm package archives and extracting them into the expected `vendor/` directories.

### Install dependencies — macOS, Linux, WSL

Run this from the `document_studio` directory:

```bash
set -e

for lib in \
  "pdfjs-dist 6.5.438 pdfjs" \
  "pdf-lib 1.17.1 pdf-lib" \
  "marked 18.2.1 marked" \
  "dompurify 3.4.18 dompurify" \
  "katex 0.19.1 katex" \
  "mermaid 12.3.0 mermaid"
do
  set -- $lib
  pkg=$1
  ver=$2
  dir=$3

  mkdir -p "vendor/$dir"
  curl -fsSL -o "/tmp/$dir.tgz" \
    "https://registry.npmjs.org/$pkg/-/$pkg-$ver.tgz"
  tar -xzf "/tmp/$dir.tgz" -C "vendor/$dir" --strip-components=1
  rm "/tmp/$dir.tgz"
done

mkdir -p vendor/highlightjs
curl -fsSL -o /tmp/highlightjs.tgz \
  "https://registry.npmjs.org/@highlightjs/cdn-assets/-/cdn-assets-11.12.0.tgz"
tar -xzf /tmp/highlightjs.tgz -C vendor/highlightjs --strip-components=1
rm /tmp/highlightjs.tgz
```

### Install dependencies — Windows PowerShell

Run this from the `document_studio` directory:

```powershell
$ErrorActionPreference = "Stop"

$libs = @(
  @{pkg="pdfjs-dist"; ver="6.5.438"; dir="pdfjs"},
  @{pkg="pdf-lib"; ver="1.17.1"; dir="pdf-lib"},
  @{pkg="marked"; ver="18.2.1"; dir="marked"},
  @{pkg="dompurify"; ver="3.4.18"; dir="dompurify"},
  @{pkg="katex"; ver="0.19.1"; dir="katex"},
  @{pkg="mermaid"; ver="12.3.0"; dir="mermaid"}
)

foreach ($lib in $libs) {
  New-Item -ItemType Directory -Force -Path "vendor/$($lib.dir)" | Out-Null
  $tgz = "$env:TEMP\$($lib.dir).tgz"

  Invoke-WebRequest `
    "https://registry.npmjs.org/$($lib.pkg)/-/$($lib.pkg)-$($lib.ver).tgz" `
    -OutFile $tgz

  tar -xzf $tgz -C "vendor/$($lib.dir)" --strip-components=1
  Remove-Item $tgz
}

New-Item -ItemType Directory -Force -Path vendor/highlightjs | Out-Null

Invoke-WebRequest `
  "https://registry.npmjs.org/@highlightjs/cdn-assets/-/cdn-assets-11.12.0.tgz" `
  -OutFile "$env:TEMP\highlightjs.tgz"

tar -xzf "$env:TEMP\highlightjs.tgz" -C vendor/highlightjs --strip-components=1
Remove-Item "$env:TEMP\highlightjs.tgz"
```

### Install dependencies — Windows Command Prompt

`curl` and `tar` are available on modern Windows versions.

Run the following commands from `document_studio`:

```bat
@echo off

mkdir vendor\pdfjs
curl -fsSL -o "%TEMP%\pdfjs.tgz" https://registry.npmjs.org/pdfjs-dist/-/pdfjs-dist-6.5.438.tgz || exit /b 1
tar -xzf "%TEMP%\pdfjs.tgz" -C vendor\pdfjs --strip-components=1 || exit /b 1
del "%TEMP%\pdfjs.tgz"

mkdir vendor\pdf-lib
curl -fsSL -o "%TEMP%\pdf-lib.tgz" https://registry.npmjs.org/pdf-lib/-/pdf-lib-1.17.1.tgz || exit /b 1
tar -xzf "%TEMP%\pdf-lib.tgz" -C vendor\pdf-lib --strip-components=1 || exit /b 1
del "%TEMP%\pdf-lib.tgz"

mkdir vendor\marked
curl -fsSL -o "%TEMP%\marked.tgz" https://registry.npmjs.org/marked/-/marked-18.2.1.tgz || exit /b 1
tar -xzf "%TEMP%\marked.tgz" -C vendor\marked --strip-components=1 || exit /b 1
del "%TEMP%\marked.tgz"

mkdir vendor\dompurify
curl -fsSL -o "%TEMP%\dompurify.tgz" https://registry.npmjs.org/dompurify/-/dompurify-3.4.18.tgz || exit /b 1
tar -xzf "%TEMP%\dompurify.tgz" -C vendor\dompurify --strip-components=1 || exit /b 1
del "%TEMP%\dompurify.tgz"

mkdir vendor\katex
curl -fsSL -o "%TEMP%\katex.tgz" https://registry.npmjs.org/katex/-/katex-0.19.1.tgz || exit /b 1
tar -xzf "%TEMP%\katex.tgz" -C vendor\katex --strip-components=1 || exit /b 1
del "%TEMP%\katex.tgz"

mkdir vendor\mermaid
curl -fsSL -o "%TEMP%\mermaid.tgz" https://registry.npmjs.org/mermaid/-/mermaid-12.3.0.tgz || exit /b 1
tar -xzf "%TEMP%\mermaid.tgz" -C vendor\mermaid --strip-components=1 || exit /b 1
del "%TEMP%\mermaid.tgz"

mkdir vendor\highlightjs
curl -fsSL -o "%TEMP%\highlightjs.tgz" https://registry.npmjs.org/@highlightjs/cdn-assets/-/cdn-assets-11.12.0.tgz || exit /b 1
tar -xzf "%TEMP%\highlightjs.tgz" -C vendor\highlightjs --strip-components=1 || exit /b 1
del "%TEMP%\highlightjs.tgz"

echo Done.
```

### Expected vendor layout

After installation, the relevant package files should be available at these paths:

```text
vendor/
  pdfjs/
    build/
      pdf.min.mjs
      pdf.worker.min.mjs
  pdf-lib/
    dist/
      pdf-lib.min.js
  marked/
    lib/
      marked.esm.js
  dompurify/
    dist/
      purify.es.mjs
  katex/
    dist/
      katex.min.js
      katex.min.css
      contrib/
        auto-render.min.js
      fonts/
  mermaid/
    dist/
      mermaid.esm.min.mjs
      chunks/
  highlightjs/
    highlight.min.js
    styles/
      github.min.css
```

The PDF and Markdown import modules reference these paths. If a library fails to load, check that its expected files exist in the corresponding directory.

**Important:** The application does not use runtime CDN loading. The libraries must be installed locally for the PDF and Markdown features that depend on them.

## Project Structure

The project is organized by document type. Each document type owns its tools, components, and registry export. Shared application code remains in the top-level `js/` directories.

```text
document_studio/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── ui.js
│   ├── storage.js
│   ├── components/
│   │   ├── dashboard.js
│   │   ├── tool-view.js
│   │   ├── converter-view.js
│   │   └── bulk-view.js
│   ├── tools/
│   │   ├── vendor.js
│   │   └── files.js
│   ├── json/
│   │   ├── export.js
│   │   ├── tools/
│   │   └── components/
│   ├── csv/
│   │   ├── export.js
│   │   ├── tools/
│   │   └── components/
│   ├── xml/
│   │   ├── export.js
│   │   ├── tools/
│   │   └── components/
│   ├── html/
│   │   ├── export.js
│   │   ├── tools/
│   │   └── components/
│   ├── pdf/
│   │   ├── import.js
│   │   ├── export.js
│   │   ├── tools/
│   │   └── components/
│   └── markdown/
│       ├── import.js
│       ├── export.js
│       ├── tools/
│       └── components/
└── vendor/
```

`vendor/` is populated by the dependency installation commands. The JSON, CSV, XML, and HTML document types do not require it.

## Architecture

### Application structure

- **`app.js`** — Builds the tool registry from each document type's `export.js`. Exposes application state, notifications, and registry lookup helpers.
- **`ui.js`** — Handles hash-based routing, navigation, theme switching, and application state import/export/clear.
- **`storage.js`** — Provides namespaced `localStorage` access.
- **`components/dashboard.js`** — Displays registry entries grouped by document type and tool category.
- **`components/tool-view.js`** — Shared component factory for standalone form-driven tools.
- **`components/converter-view.js`** — Shared component factory for single-file and bulk converter modes.
- **`components/bulk-view.js`** — Shared component factory for multi-file bulk operations.
- **`tools/vendor.js`** — Shared loader for locally vendored third-party libraries.
- **`tools/files.js`** — Shared file-reading and download helpers.

### Document-type folders

Each document type has its own folder under `js/`:

- `json/`
- `csv/`
- `xml/`
- `html/`
- `pdf/`
- `markdown/`

Each folder contains its own tool logic, components, and `export.js` registry entries.

PDF and Markdown also contain an `import.js` file that declares their external libraries for the shared vendor loader.

### Registry and component contract

Every registry entry follows this general shape:

```js
{
  id,
  title,
  group,
  summary,
  component
}
```

A component implements:

```js
mount(container, app)
unmount()
```

`mount()` initializes the component inside its container. `unmount()` releases its event listeners and invalidates pending asynchronous work.

### Converters

Converters are organized under their **source document type** and convert outward to other formats.

For example:

- JSON to CSV belongs under JSON.
- CSV to JSON belongs under CSV.
- HTML to Markdown belongs under HTML.

A converter is not duplicated under its target document type.

### Adding a tool

1. Add the tool's logic module under `js/<doctype>/tools/`.
2. Add a component under `js/<doctype>/components/`.
3. Use a shared component factory where appropriate, or implement a custom `mount()` / `unmount()` component.
4. Add the registry entry to the document type's `export.js`.
5. Add the tool to the corresponding table in this README.

For a new document type, create its folder with `tools/`, `components/`, and `export.js`, then register its exported entries in `app.js`.

## Data and Privacy

Document Studio is designed for local browser-based processing.

- Editor contents and persistent tool inputs are stored in the browser's `localStorage`.
- Storage keys are namespaced with the `doc-studio:` prefix.
- Documents are not uploaded to an application backend.
- The application does not include analytics.
- Files selected for converters and bulk operations are read in memory using the browser File API and are not persisted.
- Export creates a JSON file containing the application's saved state.
- Import merges a previously exported state file.
- Clear removes only Document Studio's own saved keys, after confirmation.

The application does not provide server-side document storage or synchronization.

## Browser Support

Designed for current evergreen versions of:

- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Safari

The application requires JavaScript ES module support and should be served over HTTP/HTTPS or localhost.

Opening the application directly through `file://` is not supported.

## Limitations

The tools have intentionally defined scopes. They are not intended to replace full standards validators or specialist document-processing software.

### JSON

- JSON Path Query supports simple dot paths and bracket indices/quoted keys. It does not support wildcards, filters, or recursive descent.
- JSON to CSV and JSON to HTML Table expect an array of objects, or a single object for the HTML table. Arbitrary JSON structures are not automatically flattened.

### CSV

- Bulk CSV Merge requires the selected files to share the same column names. Files with mismatched columns are rejected.
- Numeric detection treats a column as numeric only when every non-blank value can be parsed as a number.

### XML

- The XML parser is hand-written and is not a complete XML 1.0 implementation.
- It does not perform DTD/schema validation or external entity resolution.
- XML formatting and minification recompute formatting whitespace. Whitespace-only text nodes between elements may be removed.
- XML XPath Query supports a limited path syntax: element names, positional `[n]` indices, and a trailing `@attr`.
- XML to CSV supports simple flat tabular XML only: root → repeated row elements → leaf fields. Nested field elements are not supported.

### HTML

- The HTML Validator checks tag balance. It is not a full HTML5 conformance validator.
- The HTML parser is lenient and attempts to recover from malformed markup.
- Entity decoding supports a common subset of named entities and numeric references, not the complete HTML5 entity table.
- The HTML Sanitizer is a practical cleanup utility, not a security-audited sanitizer for arbitrary untrusted web content.
- HTML Table Extractor and HTML-to-Markdown table conversion do not expand `rowspan` or `colspan`.

### PDF

- PDF Editor marks are flattened into the page when saved. They are not separate, removable PDF annotation objects.
- **PDF Whiteout is cosmetic only. It is not secure redaction.** The original content underneath the white rectangle remains in the PDF and may be recoverable. Do not use Whiteout to remove sensitive information.
- PDF Form-Field Extractor supports AcroForm fields, not XFA forms.
- PDF Splitter and Merger focus on page content and structure. Bookmarks, embedded files, and document-level JavaScript are not specially preserved.
- PDF Table Extractor is not currently included.

### Markdown

- Markdown's math, diagram, and code-highlighting features depend on the local KaTeX, Mermaid, and highlight.js libraries being installed.
- HTML export inlines CSS and fonts, so exported files can become large when many fonts or styles are used.
- Markdown currently has an editor only; additional standalone, converter, and bulk tools remain future work.

## Roadmap

The six planned document types are now represented:

- JSON
- CSV
- XML
- HTML
- PDF
- Markdown

Possible future additions:

- Markdown standalone tools, such as a validator.
- Markdown converters, including Markdown to HTML and plain text.
- Markdown bulk operations.
- Additional converters targeting Markdown, such as JSON to Markdown.
- A clearly labeled, best-effort PDF Table Extractor.