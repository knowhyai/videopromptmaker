import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://videopromptmaker.com',
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
});
