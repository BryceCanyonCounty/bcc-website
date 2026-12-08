// All doc pages, sorted by title. Shared by the docs pages and resource cards.
export function useDocsList() {
  return useAsyncData("docs-list", () =>
    queryCollection("docs").select("path", "title", "description", "version", "repo").order("title", "ASC").all()
  );
}

// Map of resource id -> doc path, e.g. { "bcc-utils": "/docs/bcc-utils" }.
export function docsPathMap(list) {
  const map = {};
  for (const doc of list || []) {
    const id = doc.path.split("/").pop();
    map[id] = doc.path;
  }
  return map;
}
