// Loader registry for vendored libraries. No libraries are required by the
// current batch of tools; entries are added here as they become needed.
const loaders = {};

export async function loadVendor(name) {
  const loader = loaders[name];
  if (!loader) {
    throw new Error(`Unknown vendor library: ${name}`);
  }
  return loader();
}
