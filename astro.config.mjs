import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://lakesole.github.io',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
