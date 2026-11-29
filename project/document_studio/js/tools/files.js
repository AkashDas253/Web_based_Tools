// Reads an array of File objects into {name, content} pairs as text.
// Shared across doc types' bulk operation components.
export async function readFilesAsText(files) {
  const list = Array.isArray(files) ? files : files ? [files] : [];
  const results = [];
  for (const file of list) {
    const content = await file.text();
    results.push({ name: file.name, content });
  }
  return results;
}

export function downloadText(filename, text, mime = 'text/plain') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Reads an array of File objects into {name, bytes (Uint8Array)} pairs, for
// binary formats like PDF. Shared across doc types' binary-file tools.
export async function readFilesAsBytes(files) {
  const list = Array.isArray(files) ? files : files ? [files] : [];
  const results = [];
  for (const file of list) {
    const buf = await file.arrayBuffer();
    results.push({ name: file.name, bytes: new Uint8Array(buf) });
  }
  return results;
}

export function downloadBytes(filename, bytes, mime = 'application/octet-stream') {
  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
