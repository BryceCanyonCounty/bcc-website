<template>
  <div>
    <section class="page-head">
      <div class="wrap">
        <span class="eyebrow">Resources</span>
        <h1>Scripts for every corner of the county</h1>
        <p>
          {{ resources.length }} free, open-source resources for RedM. Every one is on GitHub, ready to drop into
          your server or fork into something new.
        </p>
      </div>
    </section>

    <section class="wrap tools" aria-label="Filter resources">
      <div class="field search">
        <Icon name="search" />
        <input v-model="q" class="input" type="search" placeholder="Search by name or feature…" aria-label="Search resources" />
      </div>

      <div class="chips" role="group" aria-label="Category">
        <button class="chip" :aria-pressed="category === 'all' ? 'true' : 'false'" @click="category = 'all'">
          <Icon name="all" /> All <span class="count">{{ resources.length }}</span>
        </button>
        <button
          v-for="c in categories"
          :key="c.id"
          class="chip"
          :aria-pressed="category === c.id ? 'true' : 'false'"
          @click="category = category === c.id ? 'all' : c.id"
        >
          <Icon :name="c.id" /> {{ c.label }} <span class="count">{{ counts[c.id] || 0 }}</span>
        </button>
      </div>

      <div class="row">
        <label class="sel">
          <span class="sr-only">Framework</span>
          <select v-model="framework" class="select">
            <option value="all">Any framework</option>
            <option v-for="(label, id) in frameworkLabels" :key="id" :value="id">{{ label }}</option>
          </select>
        </label>
        <label class="sel">
          <span class="sr-only">Sort</span>
          <select v-model="sort" class="select">
            <option value="updated">Recently updated</option>
            <option value="name">Name</option>
            <option value="stars">Most starred</option>
          </select>
        </label>
        <span class="result mono" aria-live="polite">{{ filtered.length }} shown</span>
      </div>
    </section>

    <section class="wrap grid-wrap" aria-labelledby="results-title">
      <h2 id="results-title" class="sr-only">Results</h2>
      <TransitionGroup v-if="filtered.length" tag="div" name="fade" class="grid">
        <ResourceCard v-for="r in filtered" :key="r.id" :resource="r" :docs-path="docsMap[r.id]" />
      </TransitionGroup>
      <div v-else class="card empty">
        <p>No resources match that search.</p>
        <button class="btn btn-ghost btn-sm" @click="reset">Clear filters</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import resources from "~/data/resources.json";
import { categories, frameworkLabels } from "~/data/site.js";

usePageMeta({
  title: "Resources",
  description:
    "Browse every free, open-source RedM script from Bryce Canyon County Scripts: gameplay, economy, roleplay, world, admin and developer tools.",
});

const route = useRoute();
const router = useRouter();

const q = ref(String(route.query.q || ""));
const category = ref(categories.some((c) => c.id === route.query.category) ? route.query.category : "all");
const framework = ref(frameworkLabels[route.query.framework] ? route.query.framework : "all");
const sort = ref(["updated", "name", "stars"].includes(route.query.sort) ? route.query.sort : "updated");

const { data: docs } = await useDocsList();
const docsMap = computed(() => docsPathMap(docs.value));

const counts = computed(() => {
  const out = {};
  for (const r of resources) out[r.category] = (out[r.category] || 0) + 1;
  return out;
});

const filtered = computed(() => {
  const term = q.value.trim().toLowerCase();
  let list = resources.filter((r) => {
    if (category.value !== "all" && r.category !== category.value) return false;
    if (framework.value !== "all" && !r.frameworks.includes(framework.value)) return false;
    if (!term) return true;
    return `${r.id} ${r.title} ${r.description}`.toLowerCase().includes(term);
  });
  list = [...list];
  if (sort.value === "name") list.sort((a, b) => a.title.localeCompare(b.title));
  else if (sort.value === "stars") list.sort((a, b) => (b.stars || 0) - (a.stars || 0) || a.title.localeCompare(b.title));
  else list.sort((a, b) => (b.updated || "").localeCompare(a.updated || ""));
  return list;
});

watch([q, category, framework, sort], () => {
  const query = {};
  if (q.value.trim()) query.q = q.value.trim();
  if (category.value !== "all") query.category = category.value;
  if (framework.value !== "all") query.framework = framework.value;
  if (sort.value !== "updated") query.sort = sort.value;
  router.replace({ query });
});

function reset() {
  q.value = "";
  category.value = "all";
  framework.value = "all";
}
</script>

<style scoped>
.tools {
  display: grid;
  gap: 16px;
  padding-top: 32px;
}

.search {
  max-width: 520px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.result {
  margin-left: auto;
  font-size: 13px;
  color: var(--faint);
}

.grid-wrap {
  padding-top: 28px;
  padding-bottom: 72px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 18px;
}

.empty {
  display: grid;
  justify-items: center;
  gap: 14px;
  padding: 48px;
  color: var(--muted);
}

.fade-enter-active {
  transition: opacity 0.25s;
}
.fade-enter-from {
  opacity: 0;
}

@media (max-width: 420px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
