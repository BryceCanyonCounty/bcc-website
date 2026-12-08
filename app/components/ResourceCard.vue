<template>
  <article class="card card-hover res" :data-cat="resource.category">
    <div class="top">
      <span class="glyph" :title="categoryLabel">
        <Icon :name="resource.category" :size="20" />
      </span>
      <div class="meta">
        <span v-if="resource.release" class="mono ver" title="Latest version">
          <Icon name="tag" :size="13" />{{ resource.release }}
        </span>
        <span v-if="resource.stars" class="mono stars" :title="`${resource.stars} stars on GitHub`">
          <Icon name="star" :size="13" />{{ resource.stars }}
        </span>
      </div>
    </div>

    <h3>{{ resource.title }} <span v-if="resource.legacy" class="pill legacy" :title="resource.legacyNote">Legacy</span></h3>
    <p class="desc">
      <strong v-if="resource.legacyNote" class="legacy-note">{{ resource.legacyNote }}</strong>
      {{ resource.description }}
    </p>

    <div class="foot">
      <div class="fw">
        <span v-for="fw in resource.frameworks" :key="fw" :class="`pill pill-${fw}`">{{ frameworkLabels[fw] || fw }}</span>
      </div>
      <div class="links">
        <NuxtLink v-if="docsPath" :to="docsPath" class="btn btn-ghost btn-sm">
          <Icon name="book" /> Docs
        </NuxtLink>
        <a :href="resource.link" target="_blank" rel="noopener" class="btn btn-ghost btn-sm" :aria-label="`${resource.title} on GitHub`">
          <Icon name="github" /> GitHub
        </a>
      </div>
    </div>
  </article>
</template>

<script setup>
import { categories, frameworkLabels } from "~/data/site.js";

const props = defineProps({
  resource: { type: Object, required: true },
  docsPath: { type: String, default: null },
});

const categoryLabel = computed(
  () => categories.find((c) => c.id === props.resource.category)?.label || ""
);
</script>

<style scoped>
.res {
  display: flex;
  flex-direction: column;
  padding: 22px;
  min-height: 236px;
}

.res::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  border-radius: var(--radius) var(--radius) 0 0;
  background: var(--accent);
  opacity: 0.7;
}

.res {
  --accent: var(--rust);
}
.res[data-cat="economy"] {
  --accent: var(--sun);
}
.res[data-cat="roleplay"] {
  --accent: #c98a6b;
}
.res[data-cat="world"] {
  --accent: #8fae6a;
}
.res[data-cat="admin"] {
  --accent: #b9a0cf;
}
.res[data-cat="developer"] {
  --accent: var(--teal-hi);
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.glyph {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
}

.meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: var(--faint);
}

.meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

h3 {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
  font-size: 20px;
}

.legacy {
  color: var(--faint);
}

.legacy-note {
  color: var(--text);
  font-weight: 600;
}

.desc {
  margin-top: 8px;
  color: var(--muted);
  font-size: 14.5px;
  line-height: 1.6;
  flex: 1;
}

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 18px;
}

.fw {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.links {
  display: flex;
  gap: 6px;
  margin-left: auto;
}
</style>
