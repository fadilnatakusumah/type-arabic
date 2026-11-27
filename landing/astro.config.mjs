import { defineConfig } from 'astro/config';

// Static output: the page is type, one small typing demo, and no server.
//
// `base` matters for GitHub Pages project sites, which serve from
// /<owner>/<repo>/ rather than the domain root. The Pages workflow sets
// BASE_PATH; local dev and a custom domain leave it at '/'.
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://typearabic.app',
  base,
  build: {
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
});