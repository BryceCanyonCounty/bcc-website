// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  modules: ["@nuxt/content", "nuxt-gtag"],

  css: [
    "@fontsource-variable/inter",
    "@fontsource-variable/bitter",
    "@fontsource-variable/jetbrains-mono",
    "~/assets/css/main.css",
  ],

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
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ["/", "/resources", "/docs", "/team", "/icons"],
    },
  },
});
