<template>
  <div>
    <section class="page-head">
      <div class="wrap">
        <span class="eyebrow">The team</span>
        <h1>The folks behind BCC</h1>
        <p>
          A small crew of developers, designers and staff who build, maintain and support BCC's scripts in
          their spare time.
        </p>
      </div>
    </section>

    <section v-for="g in team" :key="g.group" class="wrap group" :class="{ small: g.small }">
      <div class="group-head">
        <h2>{{ g.group }}</h2>
        <p v-if="g.lead">{{ g.lead }}</p>
      </div>
      <div class="members">
        <div v-for="m in g.members" :key="m.username" class="card member">
          <div class="avatar">
            <img
              v-if="!failed[m.username]"
              :src="m.avatar"
              :alt="''"
              loading="lazy"
              width="96"
              height="96"
              @error="failed[m.username] = true"
            />
            <span v-else class="initials" aria-hidden="true">{{ initials(m.username) }}</span>
          </div>
          <h3>{{ m.username }}</h3>
          <p class="role">{{ m.position }}</p>
          <div v-if="m.github || m.youtube || m.twitch" class="socials">
            <a v-if="m.github" :href="m.github" target="_blank" rel="noopener" :aria-label="`${m.username} on GitHub`">
              <Icon name="github" :size="17" />
            </a>
            <a v-if="m.youtube" :href="m.youtube" target="_blank" rel="noopener" :aria-label="`${m.username} on YouTube`">
              <Icon name="youtube" :size="18" />
            </a>
            <a v-if="m.twitch" :href="m.twitch" target="_blank" rel="noopener" :aria-label="`${m.username} on Twitch`">
              <Icon name="twitch" :size="17" />
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="wrap join">
      <div class="card join-card">
        <Icon name="heart" :size="22" />
        <p>Want to help? Contributions from the community are how most BCC scripts get better.</p>
        <a :href="links.discord" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">
          <Icon name="discord" /> Say hello on Discord
        </a>
      </div>
    </section>
  </div>
</template>

<script setup>
import team from "~/data/team.json";
import { links } from "~/data/site.js";

usePageMeta({
  title: "Team",
  description: "Meet the developers, designers and staff behind Bryce Canyon County Scripts.",
});

const failed = reactive({});

const initials = (name) => {
  const words = name.trim().split(/\s+/);
  return (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase();
};
</script>

<style scoped>
.group {
  padding-top: 56px;
}

.group-head {
  display: flex;
  align-items: baseline;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}

.group-head h2 {
  font-size: 26px;
}

.group-head p {
  color: var(--muted);
}

.members {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 16px;
}

.member {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 28px 20px 24px;
}

.avatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  padding: 3px;
  background: conic-gradient(from 200deg, var(--rust), var(--sun), var(--teal), var(--rust));
}

.avatar img,
.initials {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 3px solid var(--surface);
  object-fit: cover;
  background: var(--surface-2);
}

.initials {
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 26px;
  color: var(--parchment);
}

.member h3 {
  margin-top: 16px;
  font-size: 19px;
}

.role {
  margin-top: 4px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--sun);
}

.socials {
  display: flex;
  gap: 6px;
  margin-top: 16px;
}

.socials a {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  color: var(--muted);
  border: 1px solid var(--line-strong);
  transition: color 0.15s, border-color 0.15s;
}

.socials a:hover {
  color: var(--ink);
  border-color: var(--muted);
}

/* Retired: quieter and more compact */
.small .members {
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
}

.small .member {
  padding: 20px 16px 18px;
  background: transparent;
  box-shadow: none;
}

.small .avatar {
  width: 68px;
  height: 68px;
  background: var(--line-strong);
}

.small .avatar img {
  filter: grayscale(0.4);
}

.small .initials {
  font-size: 19px;
}

.small .member h3 {
  font-size: 16px;
  margin-top: 12px;
}

.small .role {
  color: var(--faint);
}

.small .socials {
  margin-top: 12px;
}

.small .socials a {
  width: 30px;
  height: 30px;
}

.join {
  padding-top: 56px;
  padding-bottom: 72px;
}

.join-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 20px 24px;
  color: var(--rust-hi);
}

.join-card p {
  flex: 1;
  min-width: 220px;
  color: var(--text);
}
</style>
