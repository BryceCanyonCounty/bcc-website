// Sitemap, prerendered to /sitemap.xml at build time.
import { queryCollection } from "@nuxt/content/server";

const SITE = "https://bcc-scripts.com";
const PAGES = ["/", "/resources", "/docs", "/team", "/icons"];

export default defineEventHandler(async (event) => {
  const docs = await queryCollection(event, "docs").select("path").all();
  const urls = [...PAGES, ...docs.map((d) => d.path)];
  const body = urls.map((p) => `  <url><loc>${SITE}${p === "/" ? "/" : p}</loc></url>`).join("\n");
  setHeader(event, "content-type", "application/xml; charset=utf-8");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
});
