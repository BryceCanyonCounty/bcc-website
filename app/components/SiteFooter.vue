<template>
  <footer class="site-footer">
    <div class="wrap grid">
      <div class="about">
        <NuxtLink to="/" class="brand">
          <img src="/logo-96.webp" alt="" width="48" height="48" loading="lazy" decoding="async" />
          <span>Bryce Canyon County Scripts</span>
        </NuxtLink>
        <p>
          Free, open-source scripts and developer tools for RedM servers, built and maintained by the BCC
          team and community.
        </p>
      </div>

      <div class="col">
        <h2>Explore</h2>
        <NuxtLink to="/resources">Resources</NuxtLink>
        <NuxtLink to="/docs">Docs</NuxtLink>
        <NuxtLink to="/icons">Icons</NuxtLink>
        <NuxtLink to="/team">Team</NuxtLink>
      </div>

      <div class="col">
        <h2>Community</h2>
        <a :href="links.github" target="_blank" rel="noopener">GitHub</a>
        <a :href="links.discord" target="_blank" rel="noopener">Discord</a>
        <a :href="links.repo" target="_blank" rel="noopener">Edit this site</a>
      </div>
    </div>

    <div class="wrap legal">
      <p>
        Bryce Canyon County Scripts is not affiliated with or endorsed by Rockstar North, Take-Two Interactive
        or other rightsholders. Any trademarks used belong to their respective owners.
      </p>
      <p>
        © 2023–present Bryce Canyon County Scripts. Site content is licensed
        <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.
        <a :href="links.repo" target="_blank" rel="noopener" class="mono">v{{ version }}</a>
      </p>
    </div>
  </footer>
</template>

<script setup>
import pkg from "../../package.json";
import { links } from "~/data/site.js";

const version = pkg.version || "0.0.0";
</script>

<style scoped>
.site-footer {
  margin-top: 40px;
  border-top: 1px solid var(--line);
  background: var(--bg-raise);
  padding: 56px 0 32px;
}

.grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 40px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 700;
}

.about p {
  margin-top: 16px;
  max-width: 420px;
  color: var(--muted);
  font-size: 15px;
}

.col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.col h2 {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--faint);
  margin-bottom: 4px;
}

.col a {
  color: var(--text);
  font-size: 15px;
}

.col a:hover {
  color: var(--rust-hi);
}

.legal {
  margin-top: 44px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
  display: grid;
  gap: 8px;
  color: var(--faint);
  font-size: 13px;
}

.legal a {
  color: var(--muted);
  text-decoration: underline;
  text-decoration-color: var(--line-strong);
  text-underline-offset: 3px;
}

.legal a:hover {
  color: var(--rust-hi);
}

.legal .mono {
  margin-left: 6px;
}

@media (max-width: 720px) {
  .grid {
    grid-template-columns: 1fr 1fr;
  }
  .about {
    grid-column: 1 / -1;
  }
}
</style>
