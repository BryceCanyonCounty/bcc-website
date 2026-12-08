<template>
  <div>
    <!-- Hero -->
    <section class="hero" @pointermove="tilt" @pointerleave="untilt">
      <CanyonScene class="hero-art" />
      <div class="wrap hero-inner">
        <div class="hero-copy">
          <span class="eyebrow intro" style="--n: 0">RedM development studio</span>
          <h1>
            <span class="line"><span class="intro" style="--n: 1">Open-source scripts</span>{{ " " }}</span>
            <span class="line"><span class="intro" style="--n: 2">for the <em class="shine">frontier.</em></span></span>
          </h1>
          <p class="lead intro" style="--n: 3">
            Bryce Canyon County builds free, open-source resources and developer tools for RedM roleplay
            servers. Grab a script, read the docs, or help us build the next one.
          </p>
          <div class="cta intro" style="--n: 4">
            <NuxtLink to="/resources" class="btn btn-primary">
              Browse resources <Icon name="arrow" />
            </NuxtLink>
            <NuxtLink to="/docs" class="btn btn-ghost"><Icon name="book" /> Read the docs</NuxtLink>
          </div>
        </div>
        <div class="hero-badge" :style="badgeStyle">
          <img
            src="/logo-480.webp"
            alt="BCC Scripts badge: a crow perched above the canyon"
            width="420"
            height="420"
            fetchpriority="high"
          />
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section class="stats-band">
      <div v-reveal class="wrap stats">
        <div class="stat">
          <strong><CountUp :value="resources.length" /></strong>
          <span>open-source resources</span>
        </div>
        <div class="stat">
          <strong><CountUp :value="totalStars" /></strong>
          <span>stars on GitHub</span>
        </div>
        <div class="stat">
          <strong><CountUp :value="discordCount" /></strong>
          <span>Discord members</span>
        </div>
        <div class="stat">
          <strong>$0</strong>
          <span>free, always</span>
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="section">
      <div class="wrap">
        <div v-reveal class="section-head">
          <span class="eyebrow">What we build</span>
          <h2>Everything a frontier server needs</h2>
          <p>From cattle drives to court records, our scripts cover gameplay, economy and roleplay, plus the tools to run and extend your server.</p>
        </div>
        <div class="cats">
          <NuxtLink
            v-for="(c, i) in categories"
            :key="c.id"
            v-reveal="i * 70"
            :to="{ path: '/resources', query: { category: c.id } }"
            class="card card-hover cat"
          >
            <span class="cat-icon"><Icon :name="c.id" :size="24" /></span>
            <div>
              <h3>{{ c.label }} <span class="mono n">{{ counts[c.id] || 0 }}</span></h3>
              <p>{{ c.blurb }}</p>
            </div>
            <Icon name="arrow" class="go" :size="18" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Recently updated -->
    <section class="section recent">
      <div class="wrap">
        <div v-reveal class="head-row">
          <div class="section-head">
            <span class="eyebrow">Fresh from the workshop</span>
            <h2>Recently updated</h2>
          </div>
          <NuxtLink to="/resources" class="btn btn-ghost btn-sm">All resources <Icon name="arrow" /></NuxtLink>
        </div>
        <div class="grid">
          <ResourceCard
            v-for="(r, i) in recent"
            :key="r.id"
            v-reveal="i * 70"
            :resource="r"
            :docs-path="docsMap[r.id]"
          />
        </div>
      </div>
    </section>

    <!-- Developers -->
    <section class="section">
      <div class="wrap dev">
        <div v-reveal class="dev-copy">
          <span class="eyebrow">For developers</span>
          <h2>Build on the same tools we do</h2>
          <p>
            BCC Utils gives your resources blips, prompts, keys, menus, database helpers, versioning and more
            through one API. Our docs cover every function with real signatures and examples.
          </p>
          <ul class="dev-list">
            <li v-for="d in featuredDocs" :key="d.path">
              <NuxtLink :to="d.path">{{ d.title }}</NuxtLink>
              <span v-if="d.version" class="mono">v{{ d.version }}</span>
            </li>
          </ul>
          <NuxtLink to="/docs" class="btn btn-teal"><Icon name="book" /> Open the docs</NuxtLink>
        </div>
        <div v-reveal="120" class="code card" aria-label="Example code">
          <div class="code-bar">
            <span /><span /><span />
            <em class="mono">client.lua</em>
          </div>
          <pre><code class="typed"><span class="c">-- Grab the BCC Utils API once</span>
<span class="k">local</span> BccUtils = exports[<span class="s">'bcc-utils'</span>].initiate()

<span class="c">-- Drop a blip on the map</span>
<span class="k">local</span> blip = BccUtils.Blips:SetBlip(
    <span class="s">'Valentine Saloon'</span>, <span class="s">'blip_saloon'</span>, <span class="n">0.2</span>,
    <span class="n">-313.6</span>, <span class="n">805.2</span>, <span class="n">118.9</span>
)</code></pre>
        </div>
      </div>
    </section>

    <!-- Feather -->
    <section class="section feather-sec">
      <div class="wrap">
        <div v-reveal class="feather card">
          <div class="feather-art" aria-hidden="true">
            <span class="ring r1" /><span class="ring r2" /><span class="ring r3" />
            <img src="/feather-logo.svg" alt="" width="120" height="240" class="quill" loading="lazy" decoding="async" />
          </div>
          <div class="feather-copy">
            <span class="eyebrow">From the same campfire</span>
            <h2>Meet <span class="feather-word">Feather</span>, our RedM framework</h2>
            <p>
              Feather is the free, open-source framework the BCC team helps build: a contract-based Lua core with
              characters, inventory, economy, menus and admin, set up from a single txAdmin recipe. Light as a
              feather, built for the long ride.
            </p>
            <ul class="feather-points">
              <li><Icon name="layers" :size="18" /> Contract-based core</li>
              <li><Icon name="users" :size="18" /> Characters &amp; inventory</li>
              <li><Icon name="admin" :size="18" /> Admin tools built in</li>
            </ul>
            <div class="cta">
              <a :href="links.feather" target="_blank" rel="noopener" class="btn btn-teal">
                <Icon name="feather" /> Explore Feather <Icon name="external" :size="16" />
              </a>
              <a :href="links.featherDocs" target="_blank" rel="noopener" class="btn btn-ghost">
                <Icon name="book" /> Feather docs
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Open source band -->
    <section class="section-tight">
      <div class="wrap">
        <div v-reveal class="oss card">
          <div>
            <span class="eyebrow">Open source. Free. Always.</span>
            <h2>Made for the community, by the community</h2>
            <p>
              Every BCC script is built and maintained as a labor of love and shared freely. Found a bug, have an
              idea or want to contribute code? Pull requests and issues are always welcome.
            </p>
          </div>
          <div class="oss-cta">
            <a :href="links.github" target="_blank" rel="noopener" class="btn btn-primary">
              <Icon name="github" /> Contribute on GitHub
            </a>
            <a :href="links.discord" target="_blank" rel="noopener" class="btn btn-ghost">
              <Icon name="discord" /> Join the Discord
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import resources from "~/data/resources.json";
import { categories, links } from "~/data/site.js";

usePageMeta({
  title: "RedM Scripts & Developer Tools",
  description:
    "Bryce Canyon County Scripts builds free, open-source RedM scripts and developer tools. Browse resources, read the docs and join the community.",
});

// Structured data so search engines know who we are.
useHead({
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            name: "Bryce Canyon County Scripts",
            alternateName: "BCC Scripts",
            url: "https://bcc-scripts.com/",
            logo: "https://bcc-scripts.com/logo.png",
            sameAs: [links.github, links.discord],
          },
          { "@type": "WebSite", name: "BCC Scripts", url: "https://bcc-scripts.com/" },
        ],
      }),
    },
  ],
});

const { data: docs } = await useDocsList();
const docsMap = computed(() => docsPathMap(docs.value));

// BCC Utils leads the developer list; the rest follow alphabetically.
const featuredDocs = computed(() => {
  const list = [...(docs.value || [])];
  list.sort((a, b) => (b.path.endsWith("/bcc-utils") ? 1 : 0) - (a.path.endsWith("/bcc-utils") ? 1 : 0));
  return list.slice(0, 6);
});

const counts = computed(() => {
  const out = {};
  for (const r of resources) out[r.category] = (out[r.category] || 0) + 1;
  return out;
});

const totalStars = computed(() => resources.reduce((n, r) => n + (r.stars || 0), 0));

const recent = computed(() =>
  [...resources].sort((a, b) => (b.updated || "").localeCompare(a.updated || "")).slice(0, 6)
);

const discordCount = ref(null);

// The badge leans gently toward the cursor.
const lean = ref({ x: 0, y: 0 });
const badgeStyle = computed(() => ({ "--rx": `${lean.value.y * -8}deg`, "--ry": `${lean.value.x * 10}deg` }));
function tilt(e) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  lean.value = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
}
function untilt() {
  lean.value = { x: 0, y: 0 };
}

onMounted(async () => {
  try {
    const res = await fetch(`https://discord.com/api/v9/invites/${links.discordInvite}?with_counts=true`);
    const json = await res.json();
    if (json.approximate_member_count) discordCount.value = json.approximate_member_count;
  } catch {
    // Leave the placeholder if Discord is unreachable.
  }
});
</script>

<style scoped>
/* Hero */
.hero {
  position: relative;
  overflow: hidden;
  margin-top: calc(var(--header-h) * -1);
  padding-top: var(--header-h);
  min-height: 640px;
  display: flex;
  align-items: center;
}

.hero-art {
  position: absolute;
  inset: 0;
  z-index: 0;
}

/* A soft scrim keeps the headline readable over the scene, day or night. */
.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: radial-gradient(900px 520px at 18% 52%, rgb(var(--bg-rgb) / 0.55), transparent 70%);
}

.hero::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: 120px;
  background: linear-gradient(180deg, transparent, var(--bg));
  z-index: 1;
}

.hero-inner {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  align-items: center;
  gap: 40px;
  padding-top: 64px;
  padding-bottom: 140px;
}

.hero h1 {
  margin-top: 18px;
  font-size: clamp(40px, 6vw, 72px);
  font-weight: 800;
  line-height: 1.02;
}

.hero h1 .line {
  display: block;
  overflow: hidden;
  padding-bottom: 0.08em;
}

.hero h1 .line > .intro {
  display: inline-block;
}

/* "frontier." gets a little star that glints now and then. */
.shine {
  position: relative;
  font-style: normal;
  color: var(--rust-hi);
}

.shine::after {
  content: "";
  position: absolute;
  top: 0.06em;
  right: -0.4em;
  width: 0.32em;
  height: 0.32em;
  background: var(--sun);
  clip-path: polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%);
  transform: scale(0);
  animation: glint 5.5s cubic-bezier(0.34, 1.56, 0.64, 1) 2s infinite;
}

@keyframes glint {
  0%,
  70%,
  100% {
    transform: scale(0) rotate(0deg);
  }
  78% {
    transform: scale(1) rotate(45deg);
  }
  90% {
    transform: scale(0.15) rotate(120deg);
  }
}

/* Hero copy arrives in a quick cascade. Each piece starts barely visible
   rather than fully transparent, so the browser counts it as painted right
   away and the animation never delays the page's first meaningful paint. */
.intro {
  animation: intro 1s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(0.1s + var(--n) * 0.09s);
}

h1 .intro {
  animation-name: intro-up;
}

@keyframes intro {
  from {
    opacity: 0.01;
    transform: translate3d(0, 18px, 0);
  }
}

@keyframes intro-up {
  from {
    opacity: 0.01;
    transform: translate3d(0, 70%, 0);
  }
}

.lead {
  margin-top: 22px;
  max-width: 540px;
  font-size: 18px;
  color: var(--text);
  text-shadow: 0 1px 12px var(--hero-shade);
}

.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
}

.hero-badge {
  justify-self: center;
  perspective: 900px;
  animation: badge-in 1.4s cubic-bezier(0.34, 1.4, 0.64, 1) 0.5s both;
}

.hero-badge img {
  width: min(380px, 100%);
  height: auto;
  filter: drop-shadow(0 30px 50px rgba(0, 0, 0, 0.5));
  transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
  animation: float 7s ease-in-out 2s infinite;
  will-change: transform;
}

@keyframes float {
  50% {
    translate: 0 -10px;
  }
}

@keyframes badge-in {
  from {
    opacity: 0.01;
    transform: scale(0.82) rotate(-8deg);
  }
}

/* Stats */
.stats-band {
  position: relative;
  z-index: 3;
  margin-top: -64px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.stat {
  padding: 22px 24px;
  display: grid;
  gap: 2px;
}

.stat + .stat {
  border-left: 1px solid var(--line);
}

.stat strong {
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 800;
  color: var(--ink);
  line-height: 1.1;
}

.stat > span {
  font-size: 14px;
  color: var(--muted);
}

/* Categories */
.cats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.cat {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 16px;
  align-items: start;
  padding: 22px;
  color: var(--text);
}

.cat:hover {
  color: var(--text);
}

.cat-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: rgba(212, 116, 58, 0.12);
  border: 1px solid rgba(212, 116, 58, 0.3);
  color: var(--rust-hi);
}

.cat h3 {
  font-size: 19px;
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.cat .n {
  font-size: 12px;
  color: var(--faint);
  font-weight: 500;
}

.cat p {
  margin-top: 6px;
  font-size: 14.5px;
  color: var(--muted);
}

.go {
  color: var(--faint);
  transition: transform 0.2s, color 0.2s;
}

.cat:hover .go {
  color: var(--rust-hi);
  transform: translateX(3px);
}

/* Recent */
.recent {
  background: var(--bg-raise);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.head-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 40px;
}

.head-row .section-head {
  margin-bottom: 0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

/* Developers */
.dev {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  gap: 56px;
  align-items: center;
}

.dev h2 {
  font-size: clamp(28px, 3.4vw, 40px);
  margin-top: 14px;
}

.dev-copy > p {
  margin-top: 14px;
  color: var(--muted);
  font-size: 17px;
}

.dev-list {
  list-style: none;
  padding: 0;
  margin: 24px 0 28px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 20px;
}

.dev-list li {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--line-strong);
}

.dev-list a {
  color: var(--ink);
  font-weight: 500;
}

.dev-list a:hover {
  color: var(--teal-hi);
}

.dev-list .mono {
  font-size: 12px;
  color: var(--faint);
}

.code {
  overflow: hidden;
  background: #110d0a;
  border-color: #2e241c;
}

.code-bar {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
}

.code-bar span {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--line-strong);
}

.code-bar em {
  margin-left: 10px;
  font-style: normal;
  font-size: 12px;
  color: var(--faint);
}

.code pre {
  margin: 0;
  padding: 22px;
  overflow-x: auto;
  font-size: 14px;
  line-height: 1.75;
  color: #dccdb4;
}

.typed::after {
  content: "";
  display: inline-block;
  width: 8px;
  height: 1.15em;
  margin-left: 6px;
  vertical-align: -3px;
  background: #ea8f56;
  animation: blink 1.1s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

.code .c {
  color: #7d6b57;
}
.code .k {
  color: #ea8f56;
}
.code .s {
  color: #a9c98a;
}
.code .n {
  color: #8cc4cc;
}

/* Feather */
.feather-sec {
  padding-top: 0;
}

.feather {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 48px;
  align-items: center;
  padding: 44px 48px;
  overflow: hidden;
  background:
    radial-gradient(520px 300px at 12% 50%, rgba(74, 174, 214, 0.16), transparent 70%),
    var(--surface);
}

.feather-art {
  position: relative;
  display: grid;
  place-items: center;
  height: 280px;
}

.ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(74, 174, 214, 0.28);
  animation: ripple 6s ease-out infinite;
}

.r1 {
  width: 150px;
  height: 150px;
}

.r2 {
  width: 150px;
  height: 150px;
  animation-delay: -2s;
}

.r3 {
  width: 150px;
  height: 150px;
  animation-delay: -4s;
}

@keyframes ripple {
  from {
    transform: scale(0.6);
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
  to {
    transform: scale(1.9);
    opacity: 0;
  }
}

/* The quill drifts down like a real feather: a lazy sway and settle. */
.quill {
  position: relative;
  width: auto;
  height: 230px;
  filter: drop-shadow(0 16px 24px rgba(20, 60, 80, 0.35));
  will-change: transform;
  animation: sway 6s ease-in-out infinite;
  transform-origin: 50% 10%;
}

.feather:hover .quill {
  animation-duration: 2.4s;
}

@keyframes sway {
  0%,
  100% {
    transform: rotate(-7deg) translateY(-6px);
  }
  50% {
    transform: rotate(7deg) translateY(6px);
  }
}

.feather-copy h2 {
  margin-top: 12px;
  font-size: clamp(26px, 3.2vw, 38px);
}

.feather-word {
  color: #4aaed6;
}

html.light .feather-word {
  color: #217fa6;
}

.feather-copy > p {
  margin-top: 14px;
  color: var(--muted);
  font-size: 17px;
  max-width: 620px;
}

.feather-points {
  list-style: none;
  padding: 0;
  margin: 22px 0 4px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.feather-points li {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  background: rgb(var(--tint-rgb) / 0.04);
  color: var(--text);
  font-size: 14px;
}

.feather-points svg {
  color: #4aaed6;
}

/* OSS band */
.oss {
  display: grid;
  grid-template-columns: 1.4fr auto;
  align-items: center;
  gap: 40px;
  padding: 44px;
  background:
    radial-gradient(600px 220px at 0% 0%, rgba(212, 116, 58, 0.18), transparent 70%),
    radial-gradient(500px 200px at 100% 100%, rgba(91, 156, 168, 0.14), transparent 70%),
    var(--surface);
}

.oss h2 {
  margin-top: 12px;
  font-size: clamp(24px, 3vw, 34px);
}

.oss p {
  margin-top: 12px;
  color: var(--muted);
  max-width: 600px;
}

.oss-cta {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@media (max-width: 1000px) {
  .cats,
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .dev {
    grid-template-columns: 1fr;
    gap: 36px;
  }
  .oss,
  .feather {
    grid-template-columns: 1fr;
  }
  .feather-art {
    height: 200px;
  }
  .quill {
    height: 170px;
  }
  .oss-cta {
    flex-direction: row;
    flex-wrap: wrap;
  }
}

@media (max-width: 820px) {
  .hero-inner {
    grid-template-columns: 1fr;
    padding-bottom: 120px;
  }
  .hero-badge {
    display: none;
  }
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
  .stat:nth-child(3) {
    border-left: 0;
  }
  .stat:nth-child(n + 3) {
    border-top: 1px solid var(--line);
  }
}

@media (max-width: 620px) {
  .cats,
  .grid,
  .dev-list {
    grid-template-columns: 1fr;
  }
  .head-row {
    flex-direction: column;
    align-items: flex-start;
  }
  .oss,
  .feather {
    padding: 28px;
  }
}
</style>
