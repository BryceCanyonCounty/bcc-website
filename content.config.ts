import { defineCollection, defineContentConfig, z } from "@nuxt/content";

export default defineContentConfig({
  collections: {
    docs: defineCollection({
      type: "page",
      source: "docs/*.md",
      schema: z.object({
        version: z.string().optional(),
        repo: z.string().optional(),
      }),
    }),
  },
});
