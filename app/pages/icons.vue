<template>
  <div>
    <section class="page-head">
      <div class="wrap">
        <span class="eyebrow">Icons</span>
        <h1>Server icon library</h1>
        <p>
          {{ allIcons.length.toLocaleString() }} item and UI icons for RedM servers. Download them one at a time, or grab
          the whole set in one bundle.
        </p>
        <div class="head-cta">
          <a :href="bundleUrl" class="btn btn-primary" download>
            <Icon name="download" /> Download the bundle
          </a>
          <span class="muted mono small">ZIP · about 57 MB</span>
        </div>
      </div>
    </section>

    <section class="wrap tools">
      <div class="field search">
        <Icon name="search" />
        <input v-model="q" class="input" type="search" placeholder="Search icons, e.g. whiskey, horse, rifle…" aria-label="Search icons" />
      </div>
      <span class="mono muted small" aria-live="polite">{{ filtered.length.toLocaleString() }} found</span>
    </section>

    <section class="wrap grid-wrap">
      <div v-if="filtered.length" class="grid">
        <div v-for="icon in visible" :key="icon" class="card tile">
          <div class="img">
            <img :src="`/servericons/${icon}`" :alt="label(icon)" loading="lazy" width="80" height="80" />
          </div>
          <p class="name" :title="label(icon)">{{ label(icon) }}</p>
          <p class="file mono" :title="icon">{{ icon }}</p>
          <a :href="`/servericons/${icon}`" :download="icon" class="btn btn-ghost btn-sm dl">
            <Icon name="download" /> Download
          </a>
        </div>
      </div>
      <div v-else class="card empty">No icons match “{{ q }}”.</div>

      <div ref="sentinel" class="sentinel" aria-hidden="true" />
    </section>
  </div>
</template>

<script setup>
import allIcons from "~/data/icons.json";
import { links } from "~/data/site.js";

usePageMeta({
  title: "Icons",
  description: "A free library of RedM server item and UI icons. Search, download single icons or the full bundle.",
});

const PAGE = 60;
const bundleUrl = `${links.repo}/raw/main/public/servericonsbundle.zip`;

const q = ref("");
const shown = ref(PAGE);
const sentinel = ref(null);

const label = (file) => file.replace(/\.png$/i, "").replaceAll("_", " ");

const filtered = computed(() => {
  const term = q.value.trim().toLowerCase().replaceAll(" ", "_");
  return term ? allIcons.filter((f) => f.toLowerCase().includes(term)) : allIcons;
});

const visible = computed(() => filtered.value.slice(0, shown.value));

watch(q, () => {
  shown.value = PAGE;
});

let observer;
onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && shown.value < filtered.value.length) shown.value += PAGE;
    },
    { rootMargin: "600px 0px" }
  );
  if (sentinel.value) observer.observe(sentinel.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<style scoped>
.head-cta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 26px;
}

.small {
  font-size: 13px;
}

.tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding-top: 32px;
}

.search {
  flex: 1;
  max-width: 520px;
}

.grid-wrap {
  padding-top: 24px;
  padding-bottom: 72px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 14px;
}

.tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px 14px 14px;
  text-align: center;
  min-width: 0;
}

.img {
  display: grid;
  place-items: center;
  width: 100%;
  height: 96px;
  border-radius: 10px;
  background:
    radial-gradient(circle at 50% 40%, rgb(var(--tint-rgb) / 0.07), transparent 70%),
    var(--bg);
}

.img img {
  width: 72px;
  height: 72px;
  object-fit: contain;
}

.name {
  margin-top: 12px;
  width: 100%;
  color: var(--ink);
  font-size: 14px;
  font-weight: 600;
  text-transform: capitalize;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file {
  width: 100%;
  margin-top: 2px;
  color: var(--faint);
  font-size: 11px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dl {
  margin-top: 12px;
  width: 100%;
}

.empty {
  padding: 48px;
  text-align: center;
  color: var(--muted);
}

.sentinel {
  height: 1px;
}
</style>
