import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.SITE_URL || 'https://vanshika-singh.vercel.app',
  base: process.env.BASE_PATH || '/',
  integrations: [sitemap({ filter: (page) => !page.includes('/resume/pdf') })],
  prefetch: { defaultStrategy: 'hover' },
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
