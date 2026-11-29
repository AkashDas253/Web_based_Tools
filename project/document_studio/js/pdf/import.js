import { loadVendor as load } from '../tools/vendor.js';

const VENDOR_BASE = new URL('../../vendor/', import.meta.url);

export function vendorUrl(file) {
  return new URL(file, VENDOR_BASE).href;
}

// Library paths inside the vendor folder.
export const LIBS = {
  pdfjs: {
    file: 'pdfjs/build/pdf.min.mjs',
    type: 'module',
  },

  pdfLib: {
    file: 'pdf-lib/dist/pdf-lib.min.js',
    type: 'script',
    global: 'PDFLib',
  },
};

// Loads a library and configures the PDF.js worker.
export async function loadVendor(name) {
  const lib = LIBS[name];

  if (!lib) {
    throw new Error(`Unknown PDF library: ${name}`);
  }

  const result = await load(name, lib, vendorUrl);

  if (name === 'pdfjs') {
    if (!result?.GlobalWorkerOptions) {
      throw new Error('PDF.js worker options are unavailable.');
    }

    result.GlobalWorkerOptions.workerSrc = vendorUrl(
      'pdfjs/build/pdf.worker.min.mjs'
    );
  }

  return result;
}