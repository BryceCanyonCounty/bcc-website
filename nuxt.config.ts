// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  modules: ["@nuxt/content", "nuxt-gtag"],

  hooks: {
    // The Google Translate widget is ~110 KB and loads on demand; don't
    // prefetch it on every page.
    "build:manifest"(manifest) {
      for (const [id, chunk] of Object.entries(manifest)) {
        if (id.includes("google-translate-select")) chunk.prefetch = false;
      }
    },
  },

  css: ["~/assets/css/main.css"],


  app: {
    head: {
      htmlAttrs: { lang: "en" },
      titleTemplate: "%s | BCC Scripts",
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#17110d" },
        { property: "og:site_name", content: "BCC Scripts" },
        { property: "og:image", content: "https://bcc-scripts.com/logo.png" },
      ],
      link: [
        { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        { rel: "manifest", href: "/site.webmanifest" },
        { rel: "preload", href: "/fonts/inter-latin.woff2", as: "font", type: "font/woff2", crossorigin: "" },
        { rel: "preload", href: "/fonts/bitter-latin.woff2", as: "font", type: "font/woff2", crossorigin: "" },
      ],
      // Apply the saved (or system) theme before first paint, so there is no flash.
      script: [
        {
          tagPosition: "head",
          innerHTML:
            "(function(){var d=document.documentElement,t;try{t=localStorage.getItem('bcc-theme')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';d.classList.add(t)})()",
        },
      ],
    },
  },

  content: {
    experimental: { sqliteConnector: "native" },
    build: {
      markdown: {
        toc: { depth: 3, searchDepth: 3 },
        highlight: {
          theme: "github-dark-dimmed",
          langs: ["lua", "js", "ts", "json", "bash", "sql", "html", "css", "yaml", "ini"],
        },
      },
    },
  },

  gtag: {
    id: "G-D2F2LGNEDM",
    // Loaded after first interaction or idle (plugins/analytics.client.js),
    // so analytics never competes with the first paint.
    initMode: "manual",
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ["/", "/resources", "/docs", "/team", "/icons", "/sitemap.xml"],
    },
  },
});
