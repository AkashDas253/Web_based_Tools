// Generic vendor loader. A doc type's own import.js declares each library as
// { file, type: "module" | "script", pick?, global?, ready? } and a
// vendorUrl(file) resolver, then calls loadVendor(name, lib, vendorUrl).
// "module" libraries are loaded via dynamic import(); `pick` optionally
// selects one named export (otherwise the whole module namespace is
// returned). "script" libraries are injected as a <script> tag and read off
// `window[lib.global]` once loaded; `ready` optionally names a method that
// must exist on that global before it's considered usable. Results are
// cached by name so repeated calls across tools/components share one load.

const cache = new Map();
const pending = new Map();

function loadScriptTag(url) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-vendor-src="${url}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('script failed to load')), { once: true });
      if (existing.dataset.vendorLoaded === 'true') resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = url;
    script.dataset.vendorSrc = url;
    script.onload = () => {
      script.dataset.vendorLoaded = 'true';
      resolve();
    };
    script.onerror = () => reject(new Error('script failed to load'));
    document.head.appendChild(script);
  });
}

export function loadVendor(name, lib, vendorUrl) {
  if (cache.has(name)) return Promise.resolve(cache.get(name));
  if (pending.has(name)) return pending.get(name);

  const promise = (async () => {
    const url = vendorUrl(lib.file);

    if (lib.type === 'module') {
      const mod = await import(url);
      return lib.pick ? mod[lib.pick] : mod;
    }

    if (lib.type === 'script') {
      await loadScriptTag(url);
      const result = window[lib.global];
      if (!result) {
        throw new Error(`loaded but window.${lib.global} is not defined`);
      }
      if (lib.ready && typeof result[lib.ready] !== 'function') {
        throw new Error(`loaded but window.${lib.global}.${lib.ready} is not a function`);
      }
      return result;
    }

    throw new Error(`unknown vendor load type "${lib.type}"`);
  })()
    .then((result) => {
      cache.set(name, result);
      pending.delete(name);
      return result;
    })
    .catch((err) => {
      pending.delete(name);
      throw new Error(
        `Could not load vendored library "${name}" (${lib.file}): ${err.message}. Install it per the README's Vendored Dependencies section, then reload.`
      );
    });

  pending.set(name, promise);
  return promise;
}
