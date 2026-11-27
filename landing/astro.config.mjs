import { defineConfig } from 'astro/config';

// Static output: the page is type, one small typing demo, and no server.
export default defineConfig({
  site: 'https://typearabic.app',
  build: {
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
});