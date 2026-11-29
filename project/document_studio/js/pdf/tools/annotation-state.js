// Immutable list of pending annotations, keyed by an incrementing id. Kept
// deliberately dependency-free (no pdf.js, no pdf-lib) so the add/undo/query
// logic the editor relies on is fully Node-testable.

export function createAnnotationStore() {
  return { list: [], nextId: 1 };
}

// annotation: { page, type, color, opacity, rect?, points?, text? } — the
// shape of rect/points/text depends on `type` and is interpreted by
// apply-annotations.js, not validated here.
export function addAnnotation(store, annotation) {
  const withId = { ...annotation, id: store.nextId };
  return { list: [...store.list, withId], nextId: store.nextId + 1 };
}

export function undoLast(store) {
  if (store.list.length === 0) return store;
  return { list: store.list.slice(0, -1), nextId: store.nextId };
}

export function removeAnnotation(store, id) {
  return { list: store.list.filter((a) => a.id !== id), nextId: store.nextId };
}

export function clearPage(store, page) {
  return { list: store.list.filter((a) => a.page !== page), nextId: store.nextId };
}

export function clearAll(store) {
  return { list: [], nextId: store.nextId };
}

export function getPageAnnotations(store, page) {
  return store.list.filter((a) => a.page === page);
}
