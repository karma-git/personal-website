# andrewhorbach.com — monorepo

Two [Docusaurus](https://docusaurus.io/) sites in one pnpm workspace.

| Site | Domain | Purpose |
|------|--------|---------|
| `sites/landing` | [www.andrewhorbach.com](https://www.andrewhorbach.com) | Landing / about |
| `sites/tech` | [tech.andrewhorbach.com](https://tech.andrewhorbach.com) | Blog and notes: Kubernetes, Terraform, observability |

## Requirements

- Node.js ≥ 18
- pnpm 9 — `npm install -g pnpm@9`
- [Task](https://taskfile.dev) (optional) — `brew install go-task`

## Quick start

```bash
task install       # or: pnpm install
task dev:landing   # → http://localhost:3000
task dev:tech      # → http://localhost:3001
```

## Tasks

```
task                  # список задач
task install          # pnpm install
task dev:landing | dev:tech
task build:landing | build:tech | build:all
task serve:landing | serve:tech
task typecheck        # TypeScript check
task clear            # очистить кэш Docusaurus
task clean            # удалить build + node_modules
```

## Structure

```
.
├── Taskfile.yml
├── pnpm-workspace.yaml
├── package.json
├── .github/workflows/
│   ├── deploy-landing.yml
│   └── deploy-tech.yml
└── sites/
    ├── landing/              ← www.andrewhorbach.com
    └── tech/                 ← tech.andrewhorbach.com
        ├── blog/             ← dated posts
        └── docs/             ← evergreen notes (kubernetes, terraform, observability)
```

## Deploy

Not set up yet. Workflows in `.github/workflows/` are drafts: they target branch `main`
(the repo uses `master`) and need GitHub Pages enabled.
