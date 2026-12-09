// @ts-check
import { defineConfig } from 'astro/config';

// Canonical, hreflang and og:url use this. SITE_URL can override it (e.g. for a staging domain).
const site = process.env.SITE_URL ?? 'https://tervero.io';

export default defineConfig({
  site,
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'zh', 'de'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
});
