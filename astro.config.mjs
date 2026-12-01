import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://vanshika-singh.vercel.app',
  integrations: [sitemap({ filter: (page) => !page.includes('/resume/pdf') })],
  prefetch: { defaultStrategy: 'hover' },
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
