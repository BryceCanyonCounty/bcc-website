<template>
  <div class="app">
    <SiteHeader />
    <main class="err">
      <CanyonScene class="art" />
      <div class="wrap inner">
        <template v-if="target">
          <span class="eyebrow">Moved</span>
          <h1>Taking you there…</h1>
          <p>This page has a new home.</p>
          <NuxtLink :to="target" class="btn btn-primary">Continue <Icon name="arrow" /></NuxtLink>
        </template>
        <template v-else>
          <span class="eyebrow">{{ is404 ? "404" : "Error" }}</span>
          <h1>{{ is404 ? "Lost in the canyon" : "Something went wrong" }}</h1>
          <p>
            {{ is404 ? "We couldn't find that page. It may have moved, or the trail ends here." : error?.statusMessage || "Please try again in a moment." }}
          </p>
          <div class="cta">
            <button class="btn btn-primary" @click="home">Back to town</button>
            <NuxtLink to="/resources" class="btn btn-ghost" @click="clearError()">Browse resources</NuxtLink>
          </div>
        </template>
      </div>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
import { redirectFor } from "~/data/redirects.js";

const props = defineProps({ error: Object });

const is404 = computed(() => (props.error?.statusCode || props.error?.status) === 404);
const route = useRoute();
const target = ref(null);

useSeoMeta({ title: () => (is404.value ? "Page not found" : "Error") });

onMounted(() => {
  const to = redirectFor(route.path);
  if (to) {
    target.value = to;
    clearError({ redirect: to + (location.hash || "") });
  }
});

function home() {
  clearError({ redirect: "/" });
}
</script>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.err {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  min-height: 560px;
  overflow: hidden;
}

.art {
  position: absolute;
  inset: 0;
  opacity: 0.85;
}

.inner {
  position: relative;
  padding-top: 40px;
  padding-bottom: 180px;
}

h1 {
  margin-top: 16px;
  font-size: clamp(38px, 6vw, 64px);
  text-shadow: 0 2px 24px rgba(0, 0, 0, 0.5);
}

p {
  margin-top: 14px;
  max-width: 520px;
  font-size: 18px;
  color: var(--text);
}

.btn {
  margin-top: 28px;
}

.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
