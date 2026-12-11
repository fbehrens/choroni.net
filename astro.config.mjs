import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://choroni.aufb.de',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'file' },
});
