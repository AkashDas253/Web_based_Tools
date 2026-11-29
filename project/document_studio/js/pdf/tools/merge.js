// files: array of {name, bytes (Uint8Array/ArrayBuffer)}. Returns merged PDF bytes.
export async function mergePdfs(PDFLib, files) {
  if (!Array.isArray(files) || files.length < 2) {
    throw new Error('Provide at least two PDF files to merge.');
  }
  const out = await PDFLib.PDFDocument.create();
  for (const file of files) {
    let src;
    try {
      src = await PDFLib.PDFDocument.load(file.bytes);
    } catch (err) {
      throw new Error(`${file.name}: could not read as PDF (${err.message}).`);
    }
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  return out.save();
}
