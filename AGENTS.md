# Docusaurus Knowledge Base — Agent Guide

## Project Overview

Personal knowledge base of Andrew Horbach (DevOps / Platform / SRE Engineer).
Built with **Docusaurus 3** on **Node.js 20** using **pnpm 9**.

Site is deployed to GitHub Pages: `https://karma-git.github.io/Andrew-Horbach.github.io-Public/`

---

## Stack

| Layer         | Technology              |
|---------------|-------------------------|
| Framework     | Docusaurus 3.10.x       |
| Runtime       | Node.js 20 (Alpine)     |
| Package mgr   | pnpm 9 (via `npm install -g pnpm@9`) |
| Container     | Docker + docker-compose |
| Language      | **TypeScript** (`.tsx` for React components) |
| Styling       | Infima (built-in) + `src/css/custom.css` |
| Math          | remark-math + rehype-katex (KaTeX) — **enabled** |
| Diagrams      | @docusaurus/theme-mermaid — **enabled** |
| Emoji         | remark-emoji — **enabled** (`:rocket:` → 🚀) |

---

## Project Structure

```
.
├── AGENTS.md                 # This file
├── Dockerfile
├── docker-compose.yml
├── docusaurus.config.js      # Main Docusaurus config (async CJS function, not TS)
├── sidebars.js
├── tsconfig.json
├── package.json
├── docs/
│   ├── intro.md
│   ├── 1-hi.md
│   ├── reference.mdx         # Docusaurus feature reference — read before writing docs
│   ├── DevOps/
│   │   ├── 1-vagrant.mdx
│   │   ├── 2-gitops-argocd.mdx
│   │   ├── 4-rust-tools.md
│   │   ├── 5-open-shift-quick-look.md
│   │   ├── 6-platform-engineering.md
│   │   ├── K8s/
│   │   └── Linux/
│   ├── observability/
│   │   ├── sre-book-1/       # 10 chapters of Google SRE Book
│   │   └── sre-videos/
│   ├── ProgrammingLanguages/
│   │   ├── go/
│   │   └── py/
│   ├── terraform/
│   └── deprecated-DocOps/
├── blog/
│   ├── authors.yml
│   ├── 2024-01-01-hello.md
│   ├── 2021-01-30-aws-ebs-snapshots/   # folder-based post (local images)
│   ├── 2021-02-01-karma-linux/         # folder-based post (local images)
│   ├── 2021-02-15-cka-commitment/      # folder-based post (local images)
│   └── 2022-*.md / 2022-*.mdx          # flat posts
├── src/
│   ├── css/custom.css
│   └── pages/
│       ├── index.tsx         # Homepage (TypeScript)
│       └── index.module.css
└── static/                   # Static assets
    └── img/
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
# Without Docker
pnpm start          # → http://localhost:3000

# With Docker (hot-reload)
docker-compose up --build   # first run or after package.json changes
docker-compose up           # subsequent runs
```

Site available at **http://localhost:8080** (Docker) or **http://localhost:3000** (local).

The volume mount `- .:/home/app` means file changes in `docs/`, `src/`, `blog/` are picked up live by the dev server (hot reload). An anonymous volume `- /home/app/node_modules` protects the container's `node_modules` from being overwritten.

---

## Writing Documentation

**Before writing any new doc page, read `docs/reference.mdx`** — it is the canonical cheatsheet for all supported Docusaurus features (admonitions, code blocks, tabs, mermaid, math, etc.) with working examples.

### File conventions

- Use `.mdx` for pages that use JSX imports (`import Tabs from '@theme/Tabs'`, `export const`, custom components)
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

### Emoji shortcodes

`remark-emoji` is enabled — use `:rocket:` `:cloud:` `:whale:` etc. directly in markdown.

### Mermaid diagrams

Enabled via `@docusaurus/theme-mermaid`. Use standard fenced code blocks:

````md
```mermaid
flowchart TD
  A --> B
```
````

### Math / KaTeX

Enabled via `remark-math` + `rehype-katex`. Inline: `$E = mc^2$`, block: `$$...$$`.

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

### Blog posts with local images

Use folder-based structure for posts with local images:

```
blog/
└── 2024-01-01-my-post/
    ├── index.md      # or index.mdx
    └── image.png     # referenced as ./image.png
```

---

## Docusaurus Config Notes

- `onBrokenLinks: 'throw'` — broken links will fail the build. Fix them, don't change this setting.
- `baseUrl: '/Andrew-Horbach.github.io-Public/'` — all internal absolute links must start with `/blog/...` or `/docs/...` (Docusaurus prepends baseUrl automatically). Do NOT use `./blog/...` in blog posts — it double-prefixes.
- `docusaurus.config.js` exports an **async function** (`createConfig`) because `remark-math`, `rehype-katex`, and `remark-emoji` are ESM-only and require dynamic `import()`.

---

## Migrating Existing Docs

Use the `/migrate-docs` skill: it handles conversion from:
- **mkdocs-material** syntax
- **Obsidian** Markdown (wikilinks, callouts, etc.)
- **Plain Markdown**

Backup folders from the old site are at `docs-migrate/`, `blog-migrate/`, `src-migrate/`.
