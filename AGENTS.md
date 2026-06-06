# Docusaurus Knowledge Base — Agent Guide

## Project Overview

Personal knowledge base of Andrew Horbach (DevOps / Platform / SRE Engineer).
Built with **Docusaurus 3** on **Node.js 20** using **pnpm 9**.

Site is deployed to GitHub Pages: `https://karma-git.github.io/Andrew-Horbach.github.io-Public/`

---

## Stack

| Layer         | Technology              |
|---------------|-------------------------|
| Framework     | Docusaurus 3.x          |
| Runtime       | Node.js 20 (Alpine)     |
| Package mgr   | pnpm 9 (via `npm install -g pnpm@9`) |
| Container     | Docker + docker-compose |
| Language      | **TypeScript** (`.tsx` for React components) |
| Styling       | Infima (built-in) + `src/css/custom.css` |

---

## Project Structure

```
.
├── AGENTS.md                 # This file
├── Dockerfile
├── docker-compose.yml
├── docusaurus.config.js      # Main Docusaurus config (CJS, not TS — Docusaurus limitation)
├── sidebars.js
├── tsconfig.json
├── package.json
├── docs/                     # Documentation content (MDX/MD)
│   └── reference.mdx         # Docusaurus feature reference — read this before writing docs
├── blog/                     # Blog posts
├── src/
│   ├── css/custom.css
│   └── pages/
│       └── index.tsx         # Homepage
└── static/                   # Static assets (images, etc.)
```

---

## TypeScript Rules

- All React components in `src/` must use `.tsx` extension
- Props should have explicit TypeScript interfaces
- Do NOT convert `docusaurus.config.js` or `sidebars.js` to TypeScript — Docusaurus resolves these as CJS at build time and TS support there is limited
- `babel.config.js` stays as JS

---

## Running Locally

```bash
docker-compose up --build   # first run or after package.json changes
docker-compose up           # subsequent runs (uses volume mount)
```

Site available at **http://localhost:8080**

The volume mount `- .:/home/app` means file changes in `docs/`, `src/`, `blog/` are picked up live by the dev server (hot reload). An anonymous volume `- /home/app/node_modules` protects the container's `node_modules` from being overwritten.

---

## Writing Documentation

**Before writing any new doc page, read `docs/reference.mdx`** — it is the canonical cheatsheet for all supported Docusaurus features (admonitions, code blocks, tabs, mermaid, math, etc.) with working examples.

### File conventions

- Use `.mdx` for pages that use JSX components (Tabs, custom components)
- Use `.md` for plain markdown pages
- Frontmatter fields:

```yaml
---
id: unique-page-id          # optional, defaults to filename
title: Page Title
sidebar_position: 1         # controls ordering in sidebar
description: Short description for SEO
tags: [devops, k8s]
---
```

### Category metadata

Each directory can have a `_category_.json`:

```json
{
  "label": "Category Name",
  "position": 2,
  "collapsible": true,
  "collapsed": false
}
```

---

## Docusaurus Config Notes

- `onBrokenLinks: 'throw'` — broken links will fail the build. Fix them, don't change this setting.
- `baseUrl: '/Andrew-Horbach.github.io-Public/'` — all internal links must be relative or use `useBaseUrl()`
- Mermaid, KaTeX (math), and live code editor are **not yet enabled** in the current config. Enable them when needed — see `docs/reference.mdx` for the required config changes.

---

## Migrating Existing Docs

Use the `/migrate-docs` skill: it handles conversion from:
- **mkdocs-material** syntax
- **Obsidian** Markdown (wikilinks, callouts, etc.)
- **Plain Markdown**

Backup folders from the old site are at `docs-migrate/`, `blog-migrate/`, `src-migrate/`.
