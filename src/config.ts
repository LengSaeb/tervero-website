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
  // Newsletter via Brevo (EU). The signup form (article pages and footer) appears only when
  // enabled is true. Subscribers confirm by email (double opt-in) and land in the list of the
  // language they signed up in. New articles are mailed by .github/workflows/newsletter.yml.
  // The API key is never stored here: set BREVO_API_KEY in Vercel and in the GitHub secrets.
  newsletter: {
    enabled: false,
    /** Brevo contact list ID per language. */
    lists: { en: 0, zh: 0, de: 0 },
    /** Brevo double opt-in confirmation template ID per language. */
    doiTemplates: { en: 0, zh: 0, de: 0 },
    /** Sender of the article emails; the address must be a verified sender in Brevo. */
    sender: { name: 'Tervero', email: '' },
  },
  // Site forms send email through Resend (RESEND_API_KEY in the Vercel env). Nothing is stored
  // on the website. mailFrom is the sender of every form email; its domain must be verified in Resend.
  mailFrom: { name: 'Tervero', email: '' },
  // Job applications: the form on every job page posts to /api/apply, which emails the application
  // (CV attached) to inbox and sends the candidate a confirmation. While enabled is false the form
  // is hidden and the Apply button links to /contact.
  careers: {
    enabled: false,
    /** Address that receives applications, e.g. jobs@<domain>. */
    inbox: '',
  },
  // Contact form on /contact: posts to /api/contact, which emails the enquiry to inbox. While
  // enabled is false the form is shown disabled with a notice (contact.pending).
  contactForm: {
    enabled: false,
    /** Address that receives enquiries, e.g. hello@<domain>. */
    inbox: '',
  },
  // false adds noindex to every page and disallows crawling in robots.txt.
  indexable: true,
};

export const locales = ['en', 'zh', 'de'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const htmlLang: Record<Locale, string> = { en: 'en', zh: 'zh-CN', de: 'de' };
export const localeLabel: Record<Locale, string> = { en: 'EN', zh: 'ZH', de: 'DE' };
export const ogLocale: Record<Locale, string> = { en: 'en_US', zh: 'zh_CN', de: 'de_DE' };
export const localeName: Record<Locale, string> = { en: 'English', zh: '中文', de: 'Deutsch' };
