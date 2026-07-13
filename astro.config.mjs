import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://analyticsinaction.github.io',
  base: '/anthropic-cert-learning',
  output: 'static',
  build: {
    format: 'directory'
  }
});
