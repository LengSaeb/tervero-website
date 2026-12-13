// Helpers for the Insights section (articles in src/content/insights/<lang>/<slug>.md).
import { getCollection, type CollectionEntry } from 'astro:content';
import { locales, type Locale } from './config';

export type Insight = CollectionEntry<'insights'>;

const showDrafts = import.meta.env.DEV;
// getCollection() logs a warning on every page while the folder is empty, so skip it then.
const hasFiles = Object.keys(import.meta.glob('./content/insights/*/*.md')).length > 0;

/** "en/vat-registration-germany" -> { lang: 'en', slug: 'vat-registration-germany' } */
export function parseId(id: string): { lang: Locale; slug: string } {
  const [lang, ...rest] = id.split('/');
  return { lang: lang as Locale, slug: rest.join('/') };
}

/** Published articles (plus drafts in dev), newest first. */
export async function insights(locale?: Locale): Promise<Insight[]> {
  if (!hasFiles) return [];
  const all = await getCollection('insights', (e) => showDrafts || !e.data.draft);
  return all
    .filter((e) => !locale || parseId(e.id).lang === locale)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Locales in which an article with this slug exists. */
export async function translations(slug: string): Promise<Locale[]> {
  const all = await insights();
  return locales.filter((l) => all.some((e) => parseId(e.id).lang === l && parseId(e.id).slug === slug));
}

/** Locales that have at least one article (the list page and nav link exist only for these). */
export async function insightLocales(): Promise<Locale[]> {
  const all = await insights();
  return locales.filter((l) => all.some((e) => parseId(e.id).lang === l));
}

const dateLocale: Record<Locale, string> = { en: 'en-GB', zh: 'zh-CN', de: 'de-DE' };

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(dateLocale[locale], { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(date);
}

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** Rough reading time: 230 words/min for Latin scripts, 450 characters/min for Chinese. */
export function readingMinutes(body: string | undefined, locale: Locale): number {
  const text = (body ?? '').replace(/```[\s\S]*?```|<[^>]+>|\[[^\]]*\]\([^)]*\)/g, ' ');
  const units = locale === 'zh' ? text.replace(/\s/g, '').length / 450 : text.split(/\s+/).filter(Boolean).length / 230;
  return Math.max(1, Math.round(units));
}
