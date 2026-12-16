import type { APIRoute } from 'astro';
import { locales, href, t, type Locale } from '../i18n';
import { htmlLang } from '../config';
import { insights, insightLocales, parseId, isoDate } from '../insights';

// Every localized page, with hreflang alternates. Keep in sync with src/pages/[lang]/.
const pages = [
  '', 'services/retail', 'services/analytics', 'services/compliance', 'careers',
  ...t('en').careers.jobs.list.map((j) => `careers/${j.slug}`),
  'contact', 'impressum', 'privacy',
];

type Entry = { versions: Partial<Record<Locale, string>>; lastmod?: Partial<Record<Locale, string>> };

export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const entries: Entry[] = pages.map((page) => ({ versions: Object.fromEntries(locales.map((l) => [l, href(l, page)])) }));

  // Insights: the list exists per language with articles; each article only in the languages it is written in.
  const lists = await insightLocales();
  if (lists.length) entries.push({ versions: Object.fromEntries(lists.map((l) => [l, href(l, 'insights')])) });
  const bySlug = new Map<string, Entry>();
  for (const e of await insights()) {
    const { lang, slug } = parseId(e.id);
    const entry = bySlug.get(slug) ?? { versions: {}, lastmod: {} };
    entry.versions[lang] = href(lang, `insights/${slug}`);
    entry.lastmod![lang] = isoDate(e.data.updated ?? e.data.date);
    bySlug.set(slug, entry);
  }
  entries.push(...bySlug.values());

  const urls = entries.flatMap(({ versions, lastmod }) => {
    const have = locales.filter((l) => versions[l]);
    const alts = have.map((a) => `    <xhtml:link rel="alternate" hreflang="${htmlLang[a]}" href="${abs(versions[a]!)}"/>`);
    const xDefault = versions.en ?? versions[have[0]]!;
    alts.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(xDefault)}"/>`);
    return have.map((l) => {
      const mod = lastmod?.[l] ? `\n    <lastmod>${lastmod[l]}</lastmod>` : '';
      return `  <url>\n    <loc>${abs(versions[l]!)}</loc>${mod}\n${alts.join('\n')}\n  </url>`;
    });
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
