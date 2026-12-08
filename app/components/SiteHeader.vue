<template>
  <header class="site-header" :class="{ scrolled }">
    <div class="wrap bar">
      <NuxtLink to="/" class="brand" aria-label="BCC Scripts home">
        <img src="/logo-96.webp" alt="" width="40" height="40" />
        <span class="brand-name">BCC <em>Scripts</em></span>
      </NuxtLink>

      <nav class="nav" aria-label="Main">
        <NuxtLink v-for="item in nav" :key="item.to" :to="item.to" class="nav-link">{{ item.label }}</NuxtLink>
      </nav>

      <div class="actions">
        <div class="translate" title="Translate this page">
          <GoogleTranslateSelect
            v-if="translateOn"
            default-language-code="en"
            default-page-language-code="en"
            :fetch-browser-language="false"
            trigger="click"
          />
          <button v-else class="icon-link" type="button" aria-label="Translate this page" @click="loadTranslate">
            <Icon name="globe" :size="19" />
          </button>
        </div>
        <button class="icon-link theme-toggle" type="button" aria-label="Toggle light and dark theme" title="Day or night" @click="toggle">
          <span class="ti ti-sun"><Icon name="sun" :size="20" /></span>
          <span class="ti ti-moon"><Icon name="moon" :size="19" /></span>
        </button>
        <a :href="links.github" target="_blank" rel="noopener" class="icon-link gh-link" aria-label="BCC on GitHub">
          <Icon name="github" :size="20" />
        </a>
        <a :href="links.discord" target="_blank" rel="noopener" class="btn btn-ghost btn-sm discord">
          <Icon name="discord" />
          <span>Discord</span>
        </a>
        <button
          class="icon-link menu-toggle"
          :aria-expanded="open ? 'true' : 'false'"
          aria-controls="mobile-nav"
          :aria-label="open ? 'Close menu' : 'Open menu'"
          @click="open = !open"
        >
          <Icon :name="open ? 'close' : 'menu'" :size="22" />
        </button>
      </div>
    </div>

    <Transition name="drop">
      <nav v-if="open" id="mobile-nav" class="mobile-nav" aria-label="Mobile">
        <NuxtLink to="/" class="mobile-link">Home</NuxtLink>
        <NuxtLink v-for="item in nav" :key="item.to" :to="item.to" class="mobile-link">{{ item.label }}</NuxtLink>
        <a :href="links.github" target="_blank" rel="noopener" class="mobile-link">GitHub</a>
        <a :href="links.discord" target="_blank" rel="noopener" class="btn btn-primary">
          <Icon name="discord" /> Join the Discord
        </a>
      </nav>
    </Transition>
  </header>
</template>

<script setup>
import { links, nav } from "~/data/site.js";

const { toggle } = useTheme();

// Google Translate is heavy, so it loads only when someone asks for it (or
// already picked a language on an earlier visit).
const GoogleTranslateSelect = defineAsyncComponent(() => import("@google-translate-select/vue3"));
const translateOn = ref(false);

async function loadTranslate(open = true) {
  translateOn.value = true;
  if (!open) return;
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 50));
    const activator = document.querySelector(".translate .google-translate-select-dropdown__activator");
    if (activator) {
      activator.click();
      break;
    }
  }
}
const open = ref(false);
const scrolled = ref(false);
const route = useRoute();

watch(
  () => route.fullPath,
  () => {
    open.value = false;
  }
);

function onScroll() {
  scrolled.value = window.scrollY > 8;
}

onMounted(() => {
  if (/(^|;\s*)googtrans=/.test(document.cookie)) loadTranslate(false);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});

onBeforeUnmount(() => window.removeEventListener("scroll", onScroll));
</script>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgb(var(--bg-rgb) / 0.72);
  backdrop-filter: saturate(140%) blur(14px);
  -webkit-backdrop-filter: saturate(140%) blur(14px);
  border-bottom: 1px solid transparent;
  transition: border-color 0.2s, background-color 0.2s;
}

.site-header.scrolled {
  border-bottom-color: var(--line);
  background: rgb(var(--bg-rgb) / 0.9);
}

.theme-toggle {
  position: relative;
  overflow: hidden;
}

/* Sun rises while the moon sets, and back. */
.ti {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  transition:
    transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 0.35s;
}

.ti-sun {
  transform: translateY(120%) rotate(-90deg);
  opacity: 0;
}

.bar {
  display: flex;
  align-items: center;
  gap: 28px;
  height: var(--header-h);
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  color: var(--ink);
  flex-shrink: 0;
}

.brand img {
  width: 40px;
  height: 40px;
}

.brand-name {
  font-family: var(--font-display);
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.brand-name em {
  font-style: normal;
  color: var(--rust-hi);
}

.nav {
  display: flex;
  gap: 4px;
}

.nav-link {
  padding: 8px 13px;
  border-radius: 999px;
  color: var(--muted);
  font-size: 15px;
  font-weight: 500;
  transition: color 0.15s, background-color 0.15s;
}

.nav-link:hover {
  color: var(--ink);
}

.nav-link.router-link-active {
  color: var(--ink);
  background: rgb(var(--tint-rgb) / 0.07);
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.icon-link {
  display: inline-grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  border: 0;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition: color 0.15s, background-color 0.15s;
}

.icon-link:hover {
  color: var(--ink);
  background: rgb(var(--tint-rgb) / 0.07);
}

.menu-toggle {
  display: none;
}

.translate {
  display: flex;
  align-items: center;
  height: 38px;
}

.mobile-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 18px 22px;
  border-bottom: 1px solid var(--line);
  background: var(--bg);
}

.mobile-link {
  padding: 12px 4px;
  border-bottom: 1px solid var(--line);
  color: var(--text);
  font-size: 17px;
  font-weight: 500;
}

.mobile-link.router-link-exact-active {
  color: var(--rust-hi);
}

.mobile-nav .btn {
  margin-top: 14px;
}

.drop-enter-active,
.drop-leave-active {
  transition: opacity 0.18s, transform 0.18s;
}

.drop-enter-from,
.drop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 860px) {
  .nav,
  .discord {
    display: none;
  }
  .menu-toggle {
    display: inline-grid;
  }
}

@media (max-width: 480px) {
  .bar {
    gap: 12px;
  }
  .actions {
    gap: 2px;
  }
  .gh-link {
    display: none;
  }
}
</style>

<style>
/* Third-party translate widget: show only its flag button. */
.translate .google-translate-select-dropdown__activator {
  display: flex;
  align-items: center;
  padding: 0 4px;
  cursor: pointer;
}
.translate .google-translate-select-dropdown__activator .google-translate-select-language {
  visibility: hidden !important;
  width: 28px;
}
.translate .google-translate-select-dropdown__activator .google-translate-select-language div {
  visibility: visible !important;
  width: 22px;
}
.translate .google-translate-select-dropdown__menu {
  position: absolute;
  top: 100%;
  right: 0;
  left: auto !important;
  max-height: 60vh;
  overflow-y: auto;
  background: var(--surface) !important;
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  color: var(--text);
}
.translate .google-translate-select-dropdown__menu .google-translate-select-dropdown__menu__item:hover {
  background: var(--surface-2) !important;
}
</style>
