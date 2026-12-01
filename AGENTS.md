# andrewhorbach.com

One Docusaurus app in `sites/tech`. Run `task dev` and `task build` from the root. Travel posts live in `sites/tech/travel` and panels in `sites/tech/static/img/webtoon`.

## TypeScript Rules

- All React components in `src/` must use `.tsx` extension
- Props should have explicit TypeScript interfaces
- Do NOT convert `docusaurus.config.js` or `sidebars.js` to TypeScript — Docusaurus resolves these as CJS at build time and TS support there is limited
- `babel.config.js` stays as JS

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
