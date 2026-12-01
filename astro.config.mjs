// @ts-check
import { defineConfig } from 'astro/config';

// SITE_BASE: "/" for the user site (jongyunhur.github.io), "/<repo>/" for a project-site preview.
const base = process.env.SITE_BASE ?? '/';

export default defineConfig({
  site: 'https://jongyunhur.github.io',
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
});
