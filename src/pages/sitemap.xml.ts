import type { APIRoute } from 'astro';
import { locales, href } from '../i18n';
import { htmlLang } from '../config';

// Every localized page, with hreflang alternates. Keep in sync with src/pages/[lang]/.
const pages = ['', 'services', 'services/retail', 'services/compliance', 'services/ai', 'engagement', 'about', 'contact', 'impressum', 'privacy'];

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const urls = pages.flatMap((page) =>
    locales.map((l) => {
      const alts = locales.map((a) => `    <xhtml:link rel="alternate" hreflang="${htmlLang[a]}" href="${abs(href(a, page))}"/>`).join('\n');
      return `  <url>\n    <loc>${abs(href(l, page))}</loc>\n${alts}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(href('en', page))}"/>\n  </url>`;
    }),
  );
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
