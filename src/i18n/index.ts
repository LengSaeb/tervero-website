import en from './en';
import zh from './zh';
import de from './de';
import detailsEn from './details/en';
import detailsZh from './details/zh';
import detailsDe from './details/de';
import { locales, defaultLocale, site, type Locale } from '../config';

export const dictionaries = { en, zh, de } as const;

export function t(locale: Locale) {
  return dictionaries[locale];
}

const detailDictionaries = { en: detailsEn, zh: detailsZh, de: detailsDe } as const;

/** Content of the service detail pages. */
export function details(locale: Locale) {
  return detailDictionaries[locale];
}

/** The three services. They are equal: no numbering or ranking on the site. Each has a page at /<lang>/services/<key>/. */
export const serviceKeys = ['retail', 'analytics', 'compliance'] as const;
export type ServiceKey = (typeof serviceKeys)[number];
/** Line icons for the services (24px grid, stroked): storefront, map pin, shield with check. */
export const serviceIcons: Record<ServiceKey, string> = {
  retail: 'M3 9l1.5-5h15L21 9M3 9h18M3 9v11h18V9M8 20v-5h8v5',
  analytics: 'M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10zM12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  compliance: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5',
};

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/** Static paths for every page under src/pages/[lang]/. */
export function localePaths() {
  return locales.map((lang) => ({ params: { lang } }));
}

/** Build a locale-prefixed path, e.g. href('zh', 'services') -> '/zh/services/'. */
export function href(locale: Locale, page = ''): string {
  const clean = page.replace(/^\/+|\/+$/g, '');
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

/**
 * Link attributes for every "Book a 30-minute call" button: the Cal.com page when
 * site.bookingUrl is set (opens in a new tab), otherwise the contact page.
 */
export function bookLink(locale: Locale): { href: string; target?: string; rel?: string } {
  return site.bookingUrl
    ? { href: site.bookingUrl, target: '_blank', rel: 'noopener' }
    : { href: href(locale, 'contact') };
}

/** Swap the locale segment of a pathname, keeping the rest of the path. */
export function switchLocale(pathname: string, target: Locale): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length && isLocale(parts[0])) parts.shift();
  return href(target, parts.join('/'));
}

export { locales, defaultLocale };
export type { Locale };
