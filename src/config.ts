// Site-wide settings. Fill in the TODO values once the company is registered.
export const site = {
  brand: 'Tervero',
  brandZh: '泰帆诺',
  legalName: 'Tervero UG (haftungsbeschränkt)',
  city: 'Berlin',
  // TODO: public contact address, e.g. hello@<domain>. Leave empty to hide email links.
  contactEmail: '',
  // Cal.com booking page for the 30-minute call, e.g. https://cal.com/tervero/30min.
  // When set, every "Book a 30-minute call" button opens it; when empty they go to /contact.
  bookingUrl: 'https://cal.com/tervero/30min',
  // Vercel Web Analytics (cookieless, no consent banner needed). Also enable it in the
  // Vercel project under Analytics, otherwise the script request returns 404.
  analytics: true,
  // Google Analytics 4 measurement ID (G-XXXXXXXXXX). When set, a cookie consent banner
  // appears and GA4 loads only after the visitor accepts. Leave empty to disable.
  ga4Id: 'G-Q17ZCC4QZ0',
  // Official profiles (LinkedIn company page, Crunchbase, ...). Listed as sameAs in the
  // structured data so search and AI engines can link them to this site.
  sameAs: [] as string[],
  // false adds noindex to every page and disallows crawling in robots.txt.
  indexable: true,
};

export const locales = ['en', 'zh', 'de'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const htmlLang: Record<Locale, string> = { en: 'en', zh: 'zh-CN', de: 'de' };
export const localeLabel: Record<Locale, string> = { en: 'EN', zh: '中', de: 'DE' };
export const ogLocale: Record<Locale, string> = { en: 'en_US', zh: 'zh_CN', de: 'de_DE' };
export const localeName: Record<Locale, string> = { en: 'English', zh: '中文', de: 'Deutsch' };
