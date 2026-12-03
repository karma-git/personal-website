# Andrew Horbach

One Docusaurus site in `sites/tech`. The interactive room opens the Tech Blog at `/blog` and the CV at `/cv`. The former `/tech` address redirects to the blog. Knowledge base sources are kept in `sites/tech/docs`.

Use Node 20+ and pnpm 9. From the repository root run `pnpm install --frozen-lockfile`, then `pnpm start` (http://localhost:3000). Run `pnpm build` for the production site.

## Retired articles

`sites/tech/retired-articles.json` lists the original URLs and aliases. Docusaurus publishes a localized removal notice at each path with `noindex`. Source files are kept in `sites/tech/retired-posts`.

GitHub Pages serves the notices as static HTML. To return HTTP 410 on the public domain, deploy the Pages build first, then deploy the Worker with `wrangler deploy --config sites/tech/hosting/wrangler.toml` and enable Cloudflare proxying for the apex hostname. The Worker changes the status only when the upstream HTML contains the removal notice.
