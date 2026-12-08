<template>
  <div>
    <section class="page-head">
      <div class="wrap">
        <span class="eyebrow">Documentation</span>
        <h1>Developer docs</h1>
        <p>
          Reference for the BCC resources other scripts can build on: exports, events, parameters and examples,
          written against the current source.
        </p>
      </div>
    </section>

    <section class="wrap list">
      <NuxtLink v-for="d in docs" :key="d.path" :to="d.path" class="card card-hover doc">
        <span class="doc-icon"><Icon name="book" :size="22" /></span>
        <div class="doc-body">
          <h2>{{ d.title }}</h2>
          <p>{{ d.description }}</p>
        </div>
        <div class="doc-meta">
          <span v-if="d.version" class="pill">v{{ d.version }}</span>
          <Icon name="arrow" class="go" :size="18" />
        </div>
      </NuxtLink>

      <div class="card note">
        <Icon name="github" :size="20" />
        <p>
          Spotted something out of date? Docs live in
          <a :href="`${links.repo}/tree/main/content/docs`" target="_blank" rel="noopener">content/docs</a>
          on GitHub. Pull requests welcome.
        </p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { links } from "~/data/site.js";

usePageMeta({
  title: "Docs",
  description: "Developer documentation for BCC Scripts resources: BCC Utils, Minigames, Versioner and more.",
});

const { data: docs } = await useDocsList();
</script>

<style scoped>
.list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding-top: 40px;
  padding-bottom: 72px;
}

.doc {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 18px;
  align-items: center;
  padding: 22px;
  color: var(--text);
}

.doc:hover {
  color: var(--text);
}

.doc-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  color: var(--teal-hi);
  background: rgba(91, 156, 168, 0.12);
  border: 1px solid rgba(91, 156, 168, 0.3);
}

.doc h2 {
  font-size: 20px;
}

.doc p {
  margin-top: 4px;
  font-size: 14.5px;
  color: var(--muted);
}

.doc-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.go {
  color: var(--faint);
  transition: transform 0.2s, color 0.2s;
}

.doc:hover .go {
  color: var(--teal-hi);
  transform: translateX(3px);
}

.note {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 22px;
  color: var(--muted);
  background: transparent;
  border-style: dashed;
  box-shadow: none;
}

@media (max-width: 820px) {
  .list {
    grid-template-columns: 1fr;
  }
}
</style>
