// Post-build step for `npm run generate`: inline the entry stylesheet into
// every prerendered page so the first paint needs no extra CSS request.
import fs from "node:fs";
import path from "node:path";

const out = path.resolve(".output/public");
const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".html")) pages.push(p);
  }
})(out);

const cache = new Map();
let count = 0;
for (const file of pages) {
  const html = fs.readFileSync(file, "utf8");
  const next = html.replace(/<link rel="stylesheet" href="(\/_nuxt\/entry\.[\w-]+\.css)"[^>]*>/, (tag, href) => {
    if (!cache.has(href)) {
      // Asset URLs are relative to /_nuxt/; make them root-relative.
      const css = fs.readFileSync(path.join(out, href), "utf8").replace(/url\(\.\.\//g, "url(/");
      cache.set(href, css);
    }
    return `<style>${cache.get(href)}</style>`;
  });
  if (next !== html) {
    fs.writeFileSync(file, next);
    count++;
  }
}
console.log(`Inlined entry CSS into ${count} of ${pages.length} pages.`);
