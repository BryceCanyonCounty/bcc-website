<template>
  <div v-if="page" class="wrap layout">
    <aside class="side" aria-label="All docs">
      <div class="side-inner">
        <NuxtLink to="/docs" class="back"><Icon name="book" :size="16" /> All docs</NuxtLink>
        <nav>
          <NuxtLink v-for="d in docs" :key="d.path" :to="d.path" class="side-link">{{ d.title }}</NuxtLink>
        </nav>
      </div>
    </aside>

    <article class="main">
      <header class="doc-head">
        <span class="eyebrow">Docs</span>
        <h1>{{ page.title }}</h1>
        <p v-if="page.description">{{ page.description }}</p>
        <div class="doc-meta">
          <span v-if="page.version" class="pill">v{{ page.version }}</span>
          <a v-if="page.repo" :href="page.repo" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">
            <Icon name="github" /> Source
          </a>
          <a :href="editUrl" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">Edit this page</a>
        </div>
      </header>

      <details v-if="toc.length" class="toc-mobile">
        <summary>On this page</summary>
        <a v-for="l in toc" :key="l.id" :href="`#${l.id}`" :class="`d${l.depth}`">{{ l.text }}</a>
      </details>

      <!-- The article is static HTML: skip hydrating thousands of nodes. -->
      <LazyContentRenderer hydrate-never :value="page" class="prose" />
    </article>

    <aside v-if="toc.length" class="toc" aria-label="On this page">
      <div class="toc-inner">
        <p class="toc-title">On this page</p>
        <a
          v-for="l in toc"
          :key="l.id"
          :href="`#${l.id}`"
          :class="[`d${l.depth}`, { active: active === l.id }]"
        >{{ l.text }}</a>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { links } from "~/data/site.js";

const route = useRoute();
const path = computed(() => route.path.replace(/\/+$/, ""));

const { data: page } = await useAsyncData(`doc-${path.value}`, () =>
  queryCollection("docs").path(path.value).first()
);

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: "Page not found", fatal: true });
}

const { data: docs } = await useDocsList();

usePageMeta({
  title: () => `${page.value?.title} Docs`,
  description: () => page.value?.description,
});

const editUrl = computed(() => `${links.repo}/edit/main/content${path.value}.md`);

// Flatten the generated table of contents (h2 + h3).
const toc = computed(() => {
  const out = [];
  const walk = (items) => {
    for (const l of items || []) {
      out.push({ id: l.id, text: l.text, depth: l.depth });
      if (l.children) walk(l.children);
    }
  };
  walk(page.value?.body?.toc?.links);
  return out;
});

// Highlight the section currently on screen.
const active = ref("");
let observer;

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) active.value = e.target.id;
    },
    { rootMargin: "-80px 0px -70% 0px" }
  );
  for (const l of toc.value) {
    const el = document.getElementById(l.id);
    if (el) observer.observe(el);
  }
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 210px minmax(0, 1fr) 230px;
  gap: 48px;
  max-width: 1320px;
  padding-top: 40px;
  padding-bottom: 80px;
}

.side-inner,
.toc-inner {
  position: sticky;
  top: calc(var(--header-h) + 24px);
  max-height: calc(100vh - var(--header-h) - 48px);
  overflow-y: auto;
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
}

.back:hover {
  color: var(--ink);
}

.side nav {
  display: grid;
  gap: 2px;
  border-left: 1px solid var(--line);
}

.side-link {
  padding: 7px 14px;
  margin-left: -1px;
  border-left: 2px solid transparent;
  color: var(--muted);
  font-size: 14.5px;
}

.side-link:hover {
  color: var(--ink);
}

.side-link.router-link-active {
  color: var(--rust-hi);
  border-left-color: var(--rust);
  font-weight: 600;
}

.doc-head {
  padding-bottom: 28px;
  margin-bottom: 36px;
  border-bottom: 1px solid var(--line);
}

.doc-head h1 {
  margin-top: 12px;
  font-size: clamp(34px, 4.5vw, 48px);
}

.doc-head p {
  margin-top: 12px;
  color: var(--muted);
  font-size: 18px;
}

.doc-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
}

.toc-title {
  margin-bottom: 12px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
}

.toc a {
  display: block;
  padding: 4px 0;
  color: var(--muted);
  font-size: 13.5px;
  line-height: 1.45;
}

.toc a.d3 {
  padding-left: 12px;
  font-family: var(--font-mono);
  font-size: 12.5px;
}

.toc a:hover {
  color: var(--ink);
}

.toc a.active {
  color: var(--rust-hi);
}

.toc-mobile {
  display: none;
  margin-bottom: 28px;
  padding: 12px 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--surface);
}

.toc-mobile summary {
  cursor: pointer;
  color: var(--ink);
  font-weight: 600;
}

.toc-mobile a {
  display: block;
  padding: 5px 0;
  color: var(--muted);
  font-size: 14px;
}

.toc-mobile a.d3 {
  padding-left: 14px;
}

@media (max-width: 1180px) {
  .layout {
    grid-template-columns: 200px minmax(0, 1fr);
  }
  .toc {
    display: none;
  }
  .toc-mobile {
    display: block;
  }
}

@media (max-width: 820px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .side {
    display: none;
  }
}
</style>
