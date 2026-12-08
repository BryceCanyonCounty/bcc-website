<template>
  <div class="app">
    <a href="#main" class="skip">Skip to content</a>
    <SiteHeader />
    <main id="main">
      <NuxtPage />
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
useSeoMeta({
  description:
    "Free, open-source RedM scripts and developer tools from Bryce Canyon County Scripts (BCC).",
});
</script>

<style>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app > main {
  flex: 1;
}

.skip {
  position: absolute;
  left: 12px;
  top: -60px;
  z-index: 100;
  padding: 10px 16px;
  border-radius: 8px;
  background: var(--parchment);
  color: #22160e;
  font-weight: 600;
}

.skip:focus {
  top: 12px;
}
</style>
