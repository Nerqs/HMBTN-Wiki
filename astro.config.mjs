import { defineConfig } from 'astro/config';

// Para publicar no GitHub Pages, defina SITE_BASE=/HMBTN-Wiki antes do build.
const base = process.env.SITE_BASE || '/';

export default defineConfig({
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
});
