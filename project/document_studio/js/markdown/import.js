
// Shared vendor loader
import { loadVendor as load } from "../tools/vendor.js";

// Vendor directory path
const VENDOR_BASE = new URL("../../vendor/", import.meta.url);

// Resolve vendor file paths
export function vendorUrl(file) {
  return new URL(file, VENDOR_BASE).href;
}

// Markdown dependencies. Each "file" path matches exactly where the
// install commands' tar extraction puts it (the npm package's own folder
// layout, just with the top-level "package/" wrapper stripped) - the
// downloaded file is used at its real path, never renamed or moved.
export const LIBS = {
  marked: {
    file: "marked/lib/marked.esm.js",
    type: "module",
    pick: "marked",
  },

  dompurify: {
    file: "dompurify/dist/purify.es.mjs",
    type: "module",
    pick: "default",
  },

  katex: {
    file: "katex/dist/katex.min.js",
    type: "script",
    global: "katex",
    ready: "render",
  },

  katexAutoRender: {
    file: "katex/dist/contrib/auto-render.min.js",
    type: "script",
    global: "renderMathInElement",
  },

  mermaid: {
    file: "mermaid/dist/mermaid.esm.min.mjs",
    type: "module",
    pick: "default",
  },

  highlightjs: {
    file: "highlightjs/highlight.min.js",
    type: "script",
    global: "hljs",
    ready: "highlightElement",
  },
};

// Vendor CSS files
export const VENDOR_FILES = {
  katexCSS: "katex/dist/katex.min.css",
  highlightCSS: "highlightjs/styles/github.min.css",
};

// Public loader for Markdown tools
export function loadVendor(name) {
  const lib = LIBS[name];

  if (!lib) {
    return Promise.reject(new Error(`Unknown Markdown library: ${name}`));
  }

  return load(name, lib, vendorUrl);
}
