// Old URLs from earlier versions of the site and where they live now.
// The error page checks this list and forwards visitors on arrival.

const rules = [
  // /doc/<id> became /docs/<id>
  [/^\/doc\/([^/]+)$/i, (m) => `/docs/${m[1].toLowerCase()}`],
  [/^\/doc$/i, () => "/docs"],
  // The roadmap pages were retired.
  [/^\/roadmap(\/.*)?$/i, () => "/resources"],
];

export function redirectFor(path) {
  const clean = (path || "").replace(/\/+$/, "").replace(/\.html$/i, "") || "/";
  for (const [re, to] of rules) {
    const m = clean.match(re);
    if (m) return to(m);
  }
  return null;
}
