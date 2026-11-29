import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

const site = process.env.ASTRO_SITE ?? 'https://roosc-zano.vercel.app';
const base = process.env.ASTRO_BASE ?? '/';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  output: 'static',
  integrations: [tailwind()],
});
