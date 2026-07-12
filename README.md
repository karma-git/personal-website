# andrewhorbach.com — monorepo

Three [Docusaurus](https://docusaurus.io/) sites in one pnpm workspace.

| Site | Domain | Purpose |
|------|--------|---------|
| `sites/landing` | [www.andrewhorbach.com](https://www.andrewhorbach.com) | Landing / about |
| `sites/tech` | [tech.andrewhorbach.com](https://tech.andrewhorbach.com) | DevOps, k8s, SRE notes & blog |
| `sites/self` | [self.andrewhorbach.com](https://self.andrewhorbach.com) | Travel webtoon |

## Requirements

- Node.js ≥ 18
- pnpm 9 — `npm install -g pnpm@9`
- [Task](https://taskfile.dev) — `brew install go-task`
- cwebp (для webtoon) — `brew install webp`

## Quick start

```bash
# 1. Install all dependencies
task install

# 2. Start the site you're working on
task dev:landing   # → http://localhost:3000
task dev:tech      # → http://localhost:3001
task dev:self      # → http://localhost:3002
```

## All tasks

```
task                  # показать все задачи

task install          # pnpm install для всех сайтов

task dev:landing      # dev-сервер landing (port 3000)
task dev:tech         # dev-сервер tech   (port 3001)
task dev:self         # dev-сервер self   (port 3002)

task build:landing    # собрать landing
task build:tech       # собрать tech
task build:self       # собрать self
task build:all        # собрать все три

task serve:landing    # локальный preview после сборки
task serve:tech
task serve:self

task typecheck        # TypeScript check всех сайтов
task clear            # очистить кэш Docusaurus
task clean            # удалить build + node_modules

task webtoon:convert SRC=~/Desktop/photos DST=sites/self/static/img/webtoon/my-slug
```

## Project structure

```
.
├── Taskfile.yml                  ← точка входа
├── pnpm-workspace.yaml           ← pnpm monorepo config
├── package.json                  ← корневые скрипты
├── .github/
│   └── workflows/
│       ├── deploy-landing.yml    ← auto-deploy при push в sites/landing/
│       ├── deploy-tech.yml       ← auto-deploy при push в sites/tech/
│       └── deploy-self.yml       ← auto-deploy при push в sites/self/
└── sites/
    ├── landing/                  ← www.andrewhorbach.com
    │   ├── docusaurus.config.js
    │   ├── src/pages/index.tsx   ← лендинг-страница
    │   └── src/css/custom.css
    ├── tech/                     ← tech.andrewhorbach.com
    │   ├── docusaurus.config.js
    │   ├── docs/                 ← evergreen reference (k8s, terraform, observability…)
    │   └── blog/                 ← dated posts
    └── self/                     ← self.andrewhorbach.com
        ├── docusaurus.config.js
        ├── blog/                 ← посты-путешествия (webtoon)
        └── static/img/webtoon/  ← WebP-панели
```

## Deploy

GitHub Actions запускается автоматически при `git push main` если изменились файлы в соответствующем `sites/*`.

Каждый сайт деплоится в **отдельный GitHub репозиторий** (отдельный GitHub Pages с кастомным доменом). В GitHub: Settings → Pages → Source: GitHub Actions.

Нужные репо:
- `karma-git/www.andrewhorbach.com`
- `karma-git/tech.andrewhorbach.com`
- `karma-git/self.andrewhorbach.com`

DNS (Cloudflare):
```
CNAME  www   karma-git.github.io
CNAME  tech  karma-git.github.io
CNAME  self  karma-git.github.io
```

## Adding webtoon content

```bash
# 1. Конвертировать фото
task webtoon:convert SRC=~/Desktop/turkey DST=sites/self/static/img/webtoon/turkey-may-26

# 2. Создать/обновить пост в sites/self/blog/<date>-<trip>/index.mdx
# 3. Проверить локально
task dev:self
```

Формат поста — см. `AGENTS.md`.
