// Structured data (schema.org JSON-LD) for search engines and AI answer engines.
// Only facts that are on the site: no street address, phone or founders until they are published.
import { site, htmlLang, type Locale } from './config';
import { t, details, href, serviceKeys, type ServiceKey } from './i18n';

type Json = Record<string, unknown>;

const abs = (path: string, base: URL | string | undefined) => new URL(path, base).href;

export const orgId = (base: URL | undefined) => abs('/#organization', base);
const webSiteId = (base: URL | undefined) => abs('/#website', base);

/** Organization + WebSite, emitted on every page. */
export function siteGraph(locale: Locale, base: URL | undefined): Json[] {
  const d = t(locale);
  const org: Json = {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': orgId(base),
    name: site.brand,
    alternateName: site.brandZh,
    legalName: site.legalName,
    url: abs('/', base),
    logo: { '@type': 'ImageObject', url: abs('/icon-512.png', base), width: 512, height: 512 },
    image: abs('/og-image.png', base),
    description: d.meta.description,
    address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: 'DE' },
    areaServed: { '@type': 'Place', name: 'Europe' },
    knowsLanguage: ['en', 'de', 'zh'],
    knowsAbout: d.home.topics.map((x) => x.t),
    makesOffer: serviceKeys.map((k) => ({
      '@type': 'Offer',
      itemOffered: { '@id': abs(`${href(locale, `services/${k}`)}#service`, base) },
    })),
  };
  if (site.contactEmail) org.email = site.contactEmail;
  if (site.sameAs.length) org.sameAs = site.sameAs;
  if (site.bookingUrl) {
    org.potentialAction = { '@type': 'ScheduleAction', name: d.cta.book, target: site.bookingUrl };
  }
  const webSite: Json = {
    '@type': 'WebSite',
    '@id': webSiteId(base),
    url: abs('/', base),
    name: site.brand,
    alternateName: site.brandZh,
    publisher: { '@id': orgId(base) },
    inLanguage: Object.values(htmlLang),
  };
  return [org, webSite];
}

/** Service, FAQPage and BreadcrumbList for one service detail page. */
export function serviceGraph(locale: Locale, key: ServiceKey, base: URL | undefined): Json[] {
  const d = t(locale);
  const x = details(locale);
  const s = d.services[key];
  const c = x[key];
  const url = abs(href(locale, `services/${key}`), base);
  return [
    {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: s.title,
      serviceType: s.tag,
      description: c.intro,
      url,
      inLanguage: htmlLang[locale],
      provider: { '@id': orgId(base) },
      areaServed: { '@type': 'Place', name: 'Europe' },
      audience: { '@type': 'BusinessAudience', name: c.audience },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: s.title,
        itemListElement: c.modules.map((m) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: m.t, description: m.d },
        })),
      },
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      inLanguage: htmlLang[locale],
      mainEntity: c.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    breadcrumbs(locale, base, [
      [x.labels.breadcrumb, href(locale, 'services')],
      [s.title, href(locale, `services/${key}`)],
    ]),
  ];
}

/** BreadcrumbList starting at the locale home page. */
export function breadcrumbs(locale: Locale, base: URL | undefined, trail: [string, string][]): Json {
  const items: [string, string][] = [[site.brand, href(locale)], ...trail];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: abs(path, base),
    })),
  };
}

/** Serialise a graph for a <script type="application/ld+json"> tag. */
export function ldJson(graph: Json[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}
