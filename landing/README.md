# TypeArabic landing page

Static marketing page for the app. Astro, no framework runtime, no client-side
router — the whole page is HTML, one stylesheet, and a small inlined script for
the typing demo.

## Run

```bash
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # → dist/
pnpm preview  # serve the built output
```

## Why Astro

The page is type, a comparison table, and one interactive demo. Next.js would
ship a React runtime and a hydration pass for that; Astro ships zero JavaScript
by default and only the demo's ~1 KB of script. Output is plain static files, so
it deploys anywhere — GitHub Pages, Netlify, Cloudflare Pages, an S3 bucket.

## Structure

```
src/
  pages/index.astro        the page
  components/
    Header.astro           sticky nav
    Demo.astro             the typing demo (the page's thesis)
    StarMark.astro         the logomark, shared with the app
  styles/global.css        tokens, layout, type
public/favicon.svg
```

## Design

Same tokens as the app (`docs/design.md` in the repo root): ivory canvas, lapis
primary, gold accent, IBM Plex Sans Arabic for the interface and Noto Naskh
Arabic for Arabic text. The page and the product should look like one thing.

The hero is the demo, not a screenshot. The product's whole claim is "type Latin,
get Arabic", so the page lets you do exactly that before you scroll.

## Editing the demo

`Demo.astro` holds a `MAP` of Latin key → Arabic character. It is a literal
rather than an import from `../src/core/keymap` so the landing page stays a
standalone build with no cross-package coupling. If the app's phonetic layout
changes, update this map too.

The demo only captures keys while its output box has focus, so the rest of the
page keeps normal keyboard behaviour.

## Deploying

`pnpm build` writes `dist/`. Point any static host at it.

### GitHub Pages

Pages branch sources only allow `/` or `/docs`, and `/` would serve the app's own
`index.html` rather than the landing page. So the page deploys from Actions
instead — `.github/workflows/pages.yml` builds `landing/` and uploads the output
as a Pages artifact.

One-time setup:

1. Repo → **Settings** → **Pages** → **Source** → **GitHub Actions**.
2. Push a change under `landing/`, or run the `pages` workflow manually.

The site lands at `https://<owner>.github.io/<repo>/`.

Because a project site is served from a subpath, the workflow sets `BASE_PATH`
and `SITE_URL` at build time. `astro.config.mjs` reads them, so asset URLs and
the brand link resolve correctly. Locally both default to `/`, which is what you
want for `pnpm dev`.

If you later point a custom domain at the site, set `BASE_PATH=/` in the
workflow (or drop the env var) and add the domain in Settings → Pages.

### Other hosts

Netlify, Cloudflare Pages and Vercel all work with build command `pnpm build`
and publish directory `landing/dist`. No `BASE_PATH` needed at a domain root.
