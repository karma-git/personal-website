# andrewhorbach.com — Agent Guide

## Project Overview

Personal site monorepo of Andrew Horbach (DevOps / Platform / SRE Engineer).
**Three Docusaurus sites** in one pnpm workspace, each deploying to its own domain.

| Site | Domain | Description |
|------|--------|-------------|
| `sites/landing` | www.andrewhorbach.com | Landing page / about |
| `sites/tech` | tech.andrewhorbach.com | Tech blog + knowledge base |
| `sites/self` | self.andrewhorbach.com | Travel webtoon |

---

## Stack

| Layer         | Technology              |
|---------------|-------------------------|
| Framework     | Docusaurus 3.10.x       |
| Runtime       | Node.js 20              |
| Package mgr   | pnpm 9 (workspace)      |
| Task runner   | [Task](https://taskfile.dev) (`brew install go-task`) |
| Language      | **TypeScript** (`.tsx` for React components) |
| Styling       | Infima (built-in) + `src/css/custom.css` per site |
| Math (tech)   | remark-math + rehype-katex (KaTeX) |
| Diagrams (tech) | @docusaurus/theme-mermaid |
| Emoji (tech)  | remark-emoji (`:rocket:` → 🚀) |

---

## Running locally

```bash
task install       # install all dependencies

task dev:landing   # http://localhost:3000
task dev:tech      # http://localhost:3001
task dev:self      # http://localhost:3002

task build:all     # production build all sites
task typecheck     # TypeScript check
task clear         # Docusaurus cache clear
```

See `Taskfile.yml` for the full list.

---

## Project Structure

```
.
├── AGENTS.md                 # This file
├── README.md                 # Human-readable docs
├── Taskfile.yml              # Task runner (entry point)
├── pnpm-workspace.yaml       # pnpm workspace definition
├── package.json              # root scripts
├── migrate.py                # MkDocs → Docusaurus migration script
├── .github/
│   └── workflows/
│       ├── deploy-landing.yml
│       ├── deploy-tech.yml
│       └── deploy-self.yml
└── sites/
    ├── landing/              # www.andrewhorbach.com
    │   ├── docusaurus.config.js
    │   ├── src/pages/index.tsx
    │   └── src/css/custom.css
    ├── tech/                 # tech.andrewhorbach.com
    │   ├── docusaurus.config.js  # async CJS — do NOT convert to TS
    │   ├── sidebars.js
    │   ├── docs/
    │   │   ├── reference.mdx     # read this before writing docs
    │   │   ├── kubernetes/
    │   │   ├── terraform/
    │   │   ├── platform/
    │   │   ├── observability/
    │   │   ├── resources/
    │   │   └── learning/
    │   ├── blog/
    │   └── src/
    └── self/                 # self.andrewhorbach.com
        ├── docusaurus.config.js
        ├── blog/             # one post per trip
        ├── static/img/webtoon/
        └── src/components/Webtoon.tsx
```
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
task install        # first time: install all deps

task dev:landing    # → http://localhost:3000
task dev:tech       # → http://localhost:3001
task dev:self       # → http://localhost:3002
```

Each site has its own `pnpm start` that can also be called directly from `sites/<name>/`.

---

## Content Architecture

### Docs vs Blog — decision rule

| Put in **docs/** | Put in **blog/** |
|------------------|-----------------|
| Evergreen reference (cheatsheets, guides) | Temporal / dated context ("I tried X in 2023") |
| Structured facts you return to | Opinion, narrative, personal story |
| Notes from books / courses | One-time discoveries or experiments |

### Top-level categories

| Directory | Contents |
|-----------|----------|
| `kubernetes/` | k8s, Helm, Argo CD, GitOps |
| `terraform/` | Terraform guides and cheatsheets |
| `platform/` | Platform engineering, OpenShift |
| `observability/` | SRE practices, metrics/alerts/logs/traces, SRE Book |
| `resources/` | Shell/Python/Go cheatsheets, CLI tools, hacks |
| `learning/kke/` | KodeKloud Engineer exercises (archive) |

### Tags convention

Use tags for cross-cutting concerns alongside category folders:
- `cheatsheet` — quick reference pages
- `deep-dive` — long-form guides
- `notes` — book / course / video notes
- `tools` — tool reviews and setups
- `snippet` — small code examples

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

### MkDocs-Material → Docusaurus 3

Migration script: `migrate.py` (root of repo). Source: `kb-public` repo at `/Users/ahorbach/tech/kb-public/documentation/docs`.

#### Directory mapping

| Source (MkDocs)         | Destination (Docusaurus)                              |
|-------------------------|-------------------------------------------------------|
| `docs/devops/kubernetes/` | `sites/tech/docs/kubernetes/`                       |
| `docs/devops/terraform/`  | `sites/tech/docs/terraform/`                        |
| `docs/devops/helm/`       | `sites/tech/docs/kubernetes/`                       |
| `docs/devops/` (rest)     | `sites/tech/docs/resources/` or `sites/tech/docs/platform/` |
| `docs/cncf/ci-cd/argo.md` | `sites/tech/docs/kubernetes/argo-cd.md`             |
| `docs/kke/`               | `sites/tech/docs/learning/kke/`                     |
| `docs/sre/notes/`         | `sites/tech/docs/observability/`                    |
| `docs/sre/sre-book-1/`    | skip — already exists                               |
| `docs/blog/`              | `sites/tech/blog/`                                  |
| `docs/home/career.md`     | `sites/tech/docs/career.md`                         |

#### Syntax conversions

| Feature | MkDocs | Docusaurus |
|---------|--------|------------|
| Admonitions | `!!! note "Title"` + 4-space indent | `:::note[Title]` … `:::` |
| Collapsible admonitions | `??? info` | same `:::info[Info]` (no native collapse) |
| Tabs | `=== "Tab1"` + 4-space indent | `<Tabs>` / `<TabItem>` JSX + import |
| Code highlights | `` ```py hl_lines="2 3" `` | `` ```py {2,3} `` |
| Front matter | `comments: true` | remove — no equivalent |
| Blog date | not required | add `date: YYYY-MM-DD` (from filename) |

Tabs require import at the top of the file (after frontmatter):
```
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
```

#### Common MDX build errors

| Error | Cause | Fix |
|-------|-------|-----|
| `Unexpected character /` | `<https://url>` autolink | `[https://url](https://url)` |
| `Unexpected character @` | `<email@domain>` autolink | remove `<>`, leave plain text |
| `<embed src="...">` | unsupported HTML | `[Open PDF](url)` |
| Duplicate doc id | `5-foo.md` and `12-foo.md` → same id `foo` | add `id: 5-foo` to frontmatter |
| Duplicate `<Tabs>` value | two tabs with the same derived label in one block | fix `value` manually |
| `<TabItem>` not closed | code fence with blank lines inside tab stops content collection | script tracks fence state |
| Broken internal links | MkDocs used `/kb/blog/slug` paths | rewrite to `/blog/YYYY/MM/DD/slug` |

#### Script behaviour

- Existing files in destination are **never overwritten** (existing content wins).
- Skips: `home/index.md`, `home/tags.md`, `index.md`, `docops/index.md`, `sre/sre-book-1/`.

---

## sites/self/ — Travel Webtoon Site

Docusaurus site at `sites/self/` → deploys to `self.andrewhorbach.com`.  
`docs: false`, blog-only, dark background webtoon layout.

### Structure

```
sites/self/
  static/img/webtoon/
    march-26/          # March 2025 panels
    april-11/          # April 2026 panels (12 images)
  blog/
    2025-03-26-march-trip/index.mdx
    2026-04-11-april-trip/index.mdx
  src/
    components/Webtoon.tsx   # renders vertical image strip, max-width 640px
    pages/index.tsx
  docusaurus.config.js
```

### Adding a new day — step-by-step

**1. Convert photos to WebP:**
```bash
# Via Taskfile (recommended)
task webtoon:convert SRC=~/Desktop/my-photos DST=sites/self/static/img/webtoon/<slug>

# Manual
mkdir -p sites/self/static/img/webtoon/<slug>
SRC=~/Desktop/my-photos
DST=sites/self/static/img/webtoon/<slug>
i=1
for f in "$SRC"/*.{jpeg,jpg,JPG,JPEG}; do
  [ -f "$f" ] && cwebp -q 82 "$f" -o "$DST/$i.webp" && i=$((i+1))
done
```

**2. Blog post per trip** (`sites/self/blog/<date>-<slug>/index.mdx`):
```mdx
---
title: Turkey, April 2026
date: 2026-04-11
tags: [travel, webtoon]
hide_table_of_contents: false   # enables right-side ToC
---

import Webtoon from '@site/src/components/Webtoon';

## April 11

<Webtoon folder="/img/webtoon/april-11" images={['1.webp','2.webp']} />

## April 12

<Webtoon folder="/img/webtoon/april-12" images={['1.webp','2.webp']} />
```

`##` headings → right-side ToC with day anchors. One post per trip (not per day) keeps the webtoon continuous.

**3. Run locally:**
```bash
task dev:self   # → http://localhost:3002
```
