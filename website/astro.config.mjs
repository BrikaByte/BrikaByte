import { defineConfig } from 'astro/config';

// The pages that scripts/export-mascot.mjs photographs exist in `astro dev` only.
const studioRoutes = {
  name: 'studio-routes',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev') return;
      injectRoute({ pattern: '/rig', entrypoint: './src/dev/rig.astro' });
      injectRoute({ pattern: '/card', entrypoint: './src/dev/card.astro' });
    },
  },
};

export default defineConfig({
  site: 'https://brikabyte.github.io',
  base: '/BrikaByte',
  integrations: [studioRoutes],
  devToolbar: { enabled: false },
  // The wordmark is read from ../assets/branding, the one shared copy
  vite: { server: { fs: { allow: ['..'] } } },
});
