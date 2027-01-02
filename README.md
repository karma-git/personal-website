# After Hours · Andrew Horbach

[Visit andrewhorbach.com](https://andrewhorbach.com/) · [Tech Blog](https://andrewhorbach.com/blog/) · [CV](https://andrewhorbach.com/cv/)

My personal website is an interactive 3D room. Open the **Razer** to read field notes on DevOps, platform engineering, and SRE in a Kali-style terminal. Open the **MacBook** to browse my work history, or start the **iPod** and meet Nisya and Mars. The blog and CV are available in English and Russian. [Reading View](https://andrewhorbach.com/?reading=1) gives you direct access to both.

[![The After Hours room, with a workbench and snowboard](sites/tech/static/img/editorial/room.webp)](https://andrewhorbach.com/)

## Room styles

Open the style menu at the bottom of the room to switch between Original, Slytherin, Neon, Miami, Japan and Cyprus. Select the seated avatar or press **A** with the scene focused to see the face, outfit and back views. Press **Escape** to return.

The first style change starts the music. Turning Sound off keeps subsequent visits and style changes quiet. Both languages share `room.style` and `room.sound` in local storage. A first-party `roomPrefs` cookie backs up these choices for up to 400 days and refreshes on visits. Browsers may require a gesture to resume playback.

Original and Cyprus use the iPod playlist. Slytherin, Neon, Miami and Japan use original instrumental loops generated with ElevenLabs Music and served from Cloudflare R2 via [the media manifest](sites/tech/src/room/media.ts). Japan displays Hokusai’s [Under the Wave off Kanagawa](https://www.metmuseum.org/art/collection/search/45434), The Metropolitan Museum of Art, JP1847, public domain.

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

## Room analytics

The production Pages project is managed in the infrastructure repository under `terraform/cloudflare`. Cloudflare Analytics Engine must be active on the account before Terraform can attach the `SITE_EVENTS` binding. The endpoint returns `503` while that binding is absent.

The Cloudflare Pages Function at `/api/events` writes to the `after_hours_events` Analytics Engine dataset. It counts CV opens in the MacBook, Reading View clicks from the room, and the first playback each time a clip is opened. Events contain the event name, room locale, and clip name where applicable. The application stores no visitor ID, IP address, or referrer with these events.

Group the last seven days of activity using the Analytics Engine SQL API. Use the sampling weight to sum estimated event counts.

```sql
SELECT index1 AS event, blob1 AS locale, blob2 AS clip,
       SUM(double1 * _sample_interval) AS events
FROM after_hours_events
WHERE timestamp >= NOW() - INTERVAL '7' DAY
GROUP BY event, locale, clip
ORDER BY events DESC
```
