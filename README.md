# After Hours · Andrew Horbach

[Visit andrewhorbach.com](https://andrewhorbach.com/) · [Tech Blog](https://andrewhorbach.com/blog/) · [CV](https://andrewhorbach.com/cv/)

My personal website is an interactive 3D room. Open the **Razer** to read field notes on DevOps, platform engineering, and SRE in a Kali-style terminal. Open the **MacBook** to browse my work history, or start the **iPod** and meet Nisya and Mars. The blog and CV are available in English and Russian. [Reading View](https://andrewhorbach.com/?reading=1) gives you direct access to both.

[![The After Hours room, with a workbench and snowboard](sites/tech/static/img/editorial/room.webp)](https://andrewhorbach.com/)

## Run locally

Requires Node.js 20+, pnpm 9, and [Task](https://taskfile.dev/).

```sh
task install
task dev
```

Open [localhost:3000](http://localhost:3000). Use `task build` for a production build of both languages.

## Source layout

| Path | Contents |
| --- | --- |
| `sites/tech/blog/` | English posts, with their original publication dates |
| `sites/tech/i18n/ru/` | Russian blog posts |
| `sites/tech/src/room/` | TypeScript for the Three.js room and its devices |
| `sites/tech/static/room/` | The room's HTML, styles, and bundled Three.js runtime |
| `sites/tech/src/pages/cv.tsx` | Both versions of the CV in Reading View |

The site builds with Docusaurus and deploys to Cloudflare Pages.

## Checks

The browser tests use Python 3 to serve the production files locally.

```sh
task typecheck
pnpm exec playwright install chromium
task test
```

`task test` builds and serves the production site for browser smoke tests. They cover switching article languages, both CVs, retired-post notices, and inline code in the Razer reader. GitHub Actions runs the same checks on pull requests.

With [pre-commit](https://pre-commit.com/) installed, run `pre-commit install` once. The hook checks staged JSON and YAML, merge conflict markers, and files containing private keys. Run `pre-commit run --all-files` to validate the whole checkout.

## Retired articles

[The retired URL list](sites/tech/retired-articles.json) defines the paths and aliases that serve a localized removal notice with `noindex`. The [optional Cloudflare Worker](sites/tech/hosting/retired-articles-worker.ts) returns HTTP 410 when the upstream page contains that notice. Archived source posts live in `sites/tech/retired-posts/`.
