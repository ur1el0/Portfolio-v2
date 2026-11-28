import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

const site = process.env.ASTRO_SITE ?? 'https://ur1el0.github.io';
const base = process.env.ASTRO_BASE ?? '/Portfolio-v2';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  output: 'static',
  integrations: [tailwind()],
});
