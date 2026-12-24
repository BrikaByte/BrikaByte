import { defineConfig } from '@playwright/test';

// Tests run against the production build, under the same subpath as GitHub Pages.
export default defineConfig({
  testDir: 'tests',
  reporter: 'list',
  use: { baseURL: 'http://localhost:4321/BrikaByte/' },
  webServer: { command: 'npx astro preview --ignore-lock', url: 'http://localhost:4321/BrikaByte/', reuseExistingServer: false },
});
