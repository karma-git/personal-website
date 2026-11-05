# andrewhorbach.com — Agent Guide

Personal site monorepo of Andrew Horbach (DevOps / Platform / SRE engineer).
Two Docusaurus sites in one pnpm workspace.

| Site | Domain | Description |
|------|--------|-------------|
| `sites/landing` | www.andrewhorbach.com | Landing page / about |
| `sites/tech` | tech.andrewhorbach.com | Blog + notes |

## Content principles

- Show work, not private life. No location, city, family, employer details, or EXIF in images.
- Publish only from real work or own projects. No video summaries, no LLM filler, no empty stubs.

## Stack

| Layer | Technology |
|-------|------------|
| Framework | Docusaurus 3.10.x |
| Runtime | Node.js 20 |
| Package mgr | pnpm 9 (workspace) |
| Task runner | [Task](https://taskfile.dev) |
| Language | TypeScript (`.tsx` for React components) |
| Diagrams (tech) | @docusaurus/theme-mermaid |
| Emoji (tech) | remark-emoji (`:rocket:` → 🚀) |

## Running locally

```bash
task install
task dev:landing   # http://localhost:3000
task dev:tech      # http://localhost:3001
task build:all
task typecheck
```

## Structure

```
sites/
├── landing/
│   ├── docusaurus.config.js
│   └── src/pages/index.tsx
└── tech/
    ├── docusaurus.config.js  # async CJS — do NOT convert to TS
    ├── sidebars.js
    ├── blog/
    ├── docs/
    │   ├── kubernetes/
    │   ├── terraform/
    │   └── observability/
    ├── src/pages/index.tsx   # redirects to /blog
    └── static/
```

## TypeScript rules

- React components in `src/` use `.tsx` with explicit prop interfaces.
- Keep `docusaurus.config.js`, `sidebars.js`, `babel.config.js` as JS.

## Docs vs blog

| docs/ | blog/ |
|-------|-------|
| Evergreen reference you return to | Dated story: "I tried X", a decision, an experiment |

## Writing

- `.mdx` for pages with JSX imports (`@theme/Tabs`, `@theme/TabItem`), `.md` otherwise.
- Admonitions: `:::note[Title]` … `:::` (note, tip, info, warning, danger).
- Mermaid: fenced ` ```mermaid ` blocks.
- Posts with images: folder per post (`blog/2024-01-01-slug/index.md` + `./image.png`).
- Frontmatter: `title`, `date` (blog), `description`, `tags`.

## Config notes

- `onBrokenLinks: 'throw'` — fix broken links, don't relax the setting.
- `docusaurus.config.js` exports an async function because `remark-emoji` is ESM-only.
- i18n: `en` default, `ru` locale; most posts are written in Russian.
