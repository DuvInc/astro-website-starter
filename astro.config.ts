import { defineConfig } from 'astro/config';

import machineFiles from './integrations/machine-files';
import { site } from './src/site.config';

// https://astro.build/config
export default defineConfig({
  /* Atelier201 gives the build the site's address. Everywhere else, src/site.config.ts does. */
  site: process.env.ATELIER201_SITE_URL || site.url,
  output: 'static',
  /* `/about` is the file `about.html`, so its Markdown twin is `about.md`, right next to it. */
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  markdown: { shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } } },
  integrations: [machineFiles()],
});
