# BCC Website

> The codebase behind [bcc-scripts.com](https://bcc-scripts.com): resources, developer docs, icons and team for Bryce Canyon County Scripts.

## Stack

- [Nuxt 4](https://nuxt.com/) (static generation, deployed to GitHub Pages)
- [Nuxt Content 3](https://content.nuxt.com/) for the Markdown docs
- Plain CSS with a small theme in `app/assets/css/main.css` (no CSS framework)
- Self-hosted fonts via Fontsource (Inter, Bitter, JetBrains Mono)

## Requirements

- [Node.js](https://nodejs.org/) 22.5 or newer (Nuxt Content uses Node's built-in SQLite)

## Develop

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Build

```bash
npm run generate   # static site in .output/public
npm run preview    # serve the generated site locally
```

Pushing to `main` runs `.github/workflows/release.yml`, which generates the site and deploys it to GitHub Pages.

## Project layout

```
app/
  pages/          index, resources, docs, icons, team
  components/     header, footer, cards, icons, canyon artwork
  data/           JSON and JS that feed the pages (see below)
  assets/css/     the site theme
  error.vue       404 page, also forwards old URLs (data/redirects.js)
content/docs/     one Markdown file per documented resource
public/           logo, favicons, servericons/ and the icon bundle
parser/           script that rebuilds app/data/icons.json from public/servericons
```

## Editing content

### Resources: `app/data/resources.json`

An array with one entry per resource:

```json
{
  "id": "bcc-stables",
  "title": "BCC Stables",
  "description": "One or two plain sentences on what it does.",
  "category": "roleplay",
  "frameworks": ["vorp"],
  "release": "v1.7.4",
  "updated": "2026-12-06",
  "stars": 13,
  "link": "https://github.com/BryceCanyonCounty/bcc-stables"
}
```

- `category` is one of `gameplay`, `economy`, `roleplay`, `world`, `admin`, `developer` (labels live in `app/data/site.js`).
- `frameworks` uses `vorp`, `rsg`, `feather`, `standalone`.
- Optional `"legacy": true` with a `legacyNote` marks a resource that is superseded or no longer maintained.
- A resource gets a **Docs** button automatically when `content/docs/<id>.md` exists.

### Docs: `content/docs/<id>.md`

Plain Markdown with frontmatter. The file name must match the resource `id`.

```md
---
title: BCC Stables
description: One sentence shown under the title and on the docs index.
version: 1.7.4
repo: https://github.com/BryceCanyonCounty/bcc-stables
---

Intro paragraph (the title is rendered for you, so don't add an H1).

## Section

### functionName
```

`##` and `###` headings appear in the "On this page" sidebar.

### Team: `app/data/team.json`

Groups of members (`Developers`, `Design & Staff`, `Retired`). Each member has `username`, `position`, `avatar` and optional `github`, `youtube` and `twitch` links. A group with `"small": true` renders compactly.

### Icons

Add PNGs to `public/servericons/`, then rebuild the list:

```bash
cd parser
npm run icon
```

This rewrites `app/data/icons.json`. Remember to refresh `public/servericonsbundle.zip` too.

## Contributing

See [CONTRIBUTING.md](.github/CONTRIBUTING.md).
